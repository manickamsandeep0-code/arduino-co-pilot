const vscode = require('vscode');
const path = require('path');
const { spawn } = require('child_process');

let diagnosticCollection;

function activate(context) {
    diagnosticCollection = vscode.languages.createDiagnosticCollection('arduino');
    context.subscriptions.push(diagnosticCollection);

    // Register the command to show the Co-Pilot panel
    context.subscriptions.push(
        vscode.commands.registerCommand('arduino-co-pilot.show', () => {
            CoPilotPanel.createOrShow(context.extensionPath);
        })
    );

    // Register inline completion provider for Arduino files
    context.subscriptions.push(
        vscode.languages.registerInlineCompletionItemProvider(
            { language: 'cpp', pattern: '**/*.ino' },
            new ArduinoInlineCompletionProvider(context.extensionPath)
        )
    );

    // Register code action provider for quick fixes
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
            { language: 'cpp', pattern: '**/*.ino' },
            new ArduinoCodeActionProvider(context.extensionPath),
            { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix, vscode.CodeActionKind.RefactorRewrite] }
        )
    );

    // Register hover provider for explanations
    context.subscriptions.push(
        vscode.languages.registerHoverProvider(
            { language: 'cpp', pattern: '**/*.ino' },
            new ArduinoHoverProvider(context.extensionPath)
        )
    );

    // Command to fix/improve selected code
    context.subscriptions.push(
        vscode.commands.registerCommand('arduino-co-pilot.improveCode', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) return;

            const selection = editor.selection;
            const selectedText = editor.document.getText(selection);
            
            if (!selectedText) {
                vscode.window.showWarningMessage('Please select some code to improve');
                return;
            }

            const improved = await runPythonScript(context.extensionPath, 'improve', selectedText);
            if (improved) {
                editor.edit(editBuilder => {
                    editBuilder.replace(selection, improved);
                });
            }
        })
    );

    // Command to explain selected code
    context.subscriptions.push(
        vscode.commands.registerCommand('arduino-co-pilot.explainCode', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) return;

            const selection = editor.selection;
            const selectedText = editor.document.getText(selection);
            
            if (!selectedText) {
                vscode.window.showWarningMessage('Please select some code to explain');
                return;
            }

            const explanation = await runPythonScript(context.extensionPath, 'explain', selectedText);
            if (explanation) {
                vscode.window.showInformationMessage(explanation, { modal: true });
            }
        })
    );

    // Analyze document on save
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument(document => {
            if (document.fileName.endsWith('.ino')) {
                analyzeDiagnostics(context.extensionPath, document);
            }
        })
    );
}

class CoPilotPanel {
    static currentPanel = undefined;
    static viewType = 'coPilot';

    static createOrShow(extensionPath) {
        const column = vscode.window.activeTextEditor ? vscode.window.activeTextEditor.viewColumn : undefined;

        if (CoPilotPanel.currentPanel) {
            CoPilotPanel.currentPanel._panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            CoPilotPanel.viewType,
            'Arduino Co-Pilot',
            column || vscode.ViewColumn.Two,
            {
                enableScripts: true,
                localResourceRoots: [vscode.Uri.file(path.join(extensionPath, 'media'))]
            }
        );

        CoPilotPanel.currentPanel = new CoPilotPanel(panel, extensionPath);
    }

    constructor(panel, extensionPath) {
        this._panel = panel;
        this._extensionPath = extensionPath;

        this._update();

        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        // Handle messages from the webview
        this._panel.webview.onDidReceiveMessage(
            message => {
                if (message.command === 'generate') {
                    this._runPythonScript(message.prompt);
                }
            },
            null,
            this._disposables
        );
    }

    _runPythonScript(prompt) {
        // Show a loading message in the webview
        this._panel.webview.postMessage({ command: 'showLoading' });

        const scriptPath = path.join(this._extensionPath, 'copilot_runner.py');
        // Use stdin to pass the prompt to avoid issues with special characters
        const pythonProcess = spawn('python', [scriptPath, '--mode', 'generate', '--stdin']);
        
        let output = '';
        let errorOutput = '';
        
        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            console.error(`stderr: ${data}`);
            errorOutput += data.toString();
        });

        pythonProcess.on('close', (code) => {
            console.log(`Python script exited with code ${code}`);
            console.log(`Output: ${output}`);
            console.log(`Error: ${errorOutput}`);
            
            if (code !== 0 || errorOutput) {
                this._panel.webview.postMessage({ 
                    command: 'showResult', 
                    code: `// Error occurred:\n// ${errorOutput || 'Unknown error'}`,
                    help: null 
                });
                return;
            }
            
            // Try to parse JSON response
            try {
                const result = JSON.parse(output);
                this._panel.webview.postMessage({ 
                    command: 'showResult', 
                    code: result.code,
                    help: result.help 
                });
            } catch (e) {
                console.error('Failed to parse JSON:', e);
                // If not JSON, send as plain text
                this._panel.webview.postMessage({ 
                    command: 'showResult', 
                    code: output || `// Error: Failed to parse response\n// ${e.message}`,
                    help: null 
                });
            }
        });
        
        // Write the prompt to stdin
        pythonProcess.stdin.write(prompt);
        pythonProcess.stdin.end();
    }

    dispose() {
        CoPilotPanel.currentPanel = undefined;
        this._panel.dispose();
    }

    _update() {
        this._panel.webview.html = this._getHtmlForWebview();
    }

    _getHtmlForWebview() {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Arduino Co-Pilot</title>
    <style>
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            padding: 20px; 
            color: #d4d4d4; 
            background-color: #1e1e1e;
            max-width: 1200px;
        }
        h1 { color: #4ec9b0; margin-bottom: 10px; }
        h2 { 
            color: #569cd6; 
            margin-top: 25px; 
            margin-bottom: 10px; 
            font-size: 1.3em;
            border-bottom: 1px solid #3e3e3e;
            padding-bottom: 5px;
        }
        textarea { 
            width: 98%; 
            height: 100px; 
            background-color: #252526; 
            color: #d4d4d4; 
            border: 1px solid #3e3e3e; 
            padding: 10px; 
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 14px;
            border-radius: 4px;
            resize: vertical;
        }
        textarea:focus {
            outline: none;
            border-color: #007acc;
        }
        button { 
            background-color: #0e639c; 
            color: white; 
            border: none; 
            padding: 10px 20px; 
            margin-top: 10px; 
            cursor: pointer;
            font-size: 14px;
            border-radius: 4px;
            font-weight: 500;
        }
        button:hover { background-color: #1177bb; }
        button:active { background-color: #0d5a8f; }
        #response { 
            margin-top: 25px; 
        }
        .code-block { 
            background-color: #252526; 
            border: 1px solid #3e3e3e; 
            padding: 15px; 
            font-family: 'Consolas', 'Courier New', monospace;
            white-space: pre-wrap;
            overflow-x: auto;
            border-radius: 4px;
            font-size: 13px;
            line-height: 1.5;
            color: #d4d4d4;
        }
        .help-block {
            background-color: #1a2332;
            border-left: 4px solid #4ec9b0;
            padding: 15px;
            margin-top: 15px;
            border-radius: 4px;
            line-height: 1.6;
        }
        .help-block ul {
            margin: 10px 0;
            padding-left: 25px;
        }
        .help-block li {
            margin: 5px 0;
        }
        .loader { 
            text-align: center; 
            padding: 30px; 
            color: #007acc;
            font-size: 16px;
        }
        .loader::after {
            content: '...';
            animation: dots 1.5s steps(4, end) infinite;
        }
        @keyframes dots {
            0%, 20% { content: '.'; }
            40% { content: '..'; }
            60%, 100% { content: '...'; }
        }
        .copy-btn {
            background-color: #3e3e3e;
            padding: 5px 12px;
            font-size: 12px;
            margin-top: 10px;
            border-radius: 3px;
        }
        .copy-btn:hover {
            background-color: #505050;
        }
    </style>
</head>
<body>
    <h1>🤖 Arduino Co-Pilot</h1>
    <p>Describe the Arduino code you need:</p>
    <textarea id="prompt-input" placeholder="e.g., 'blink an LED on pin 13' or 'read temperature from DHT11 sensor'"></textarea>
    <button onclick="generateCode()">Generate Code</button>
    
    <div id="response"></div>

    <script>
        const vscode = acquireVsCodeApi();

        function generateCode() {
            const prompt = document.getElementById('prompt-input').value;
            const responseDiv = document.getElementById('response');
            if (prompt) {
                vscode.postMessage({ command: 'generate', prompt: prompt });
                responseDiv.innerHTML = '<div class="loader">Generating your Arduino code</div>';
            }
        }

        function copyCode() {
            const codeBlock = document.querySelector('.code-block');
            if (codeBlock) {
                const text = codeBlock.textContent;
                navigator.clipboard.writeText(text).then(function() {
                    const btn = document.querySelector('.copy-btn');
                    const originalText = btn.textContent;
                    btn.textContent = '✓ Copied!';
                    setTimeout(function() {
                        btn.textContent = originalText;
                    }, 2000);
                });
            }
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        window.addEventListener('message', function(event) {
            const message = event.data;
            const responseDiv = document.getElementById('response');
            
            if (message.command === 'showResult') {
                let html = '<h2>📝 Generated Arduino Code<\\/h2>';
                html += '<div class="code-block">' + escapeHtml(message.code) + '<\\/div>';
                html += '<button class="copy-btn" onclick="copyCode()">📋 Copy Code<\\/button>';
                
                if (message.help) {
                    html += '<h2>🔌 Connection Instructions<\\/h2>';
                    html += '<div class="help-block">' + escapeHtml(message.help) + '<\\/div>';
                }
                
                responseDiv.innerHTML = html;
            } else if (message.command === 'showLoading') {
                responseDiv.innerHTML = '<div class="loader">Generating your Arduino code<\\/div>';
            }
        });
    <\\/script>
</body>
</html>\`;
    }
}

// Inline Completion Provider
class ArduinoInlineCompletionProvider {
    constructor(extensionPath) {
        this._extensionPath = extensionPath;
    }

    async provideInlineCompletionItems(document, position, context, token) {
        const config = vscode.workspace.getConfiguration('arduinoCoPilot');
        if (!config.get('enableInlineCompletion', true)) {
            return;
        }

        // Get context: current line + previous lines
        const lineText = document.lineAt(position.line).text;
        const prefix = lineText.substring(0, position.character);
        
        // Only trigger on meaningful contexts
        if (prefix.trim().length < 2 || prefix.endsWith(' ')) {
            return;
        }

        const contextLines = Math.min(position.line, 10);
        const contextStart = position.line - contextLines;
        const contextText = document.getText(new vscode.Range(contextStart, 0, position.line, position.character));

        try {
            const completion = await runPythonScript(this._extensionPath, 'complete', contextText);
            if (completion && completion.trim()) {
                return [new vscode.InlineCompletionItem(completion)];
            }
        } catch (error) {
            console.error('Inline completion error:', error);
        }
        
        return [];
    }
}

// Code Action Provider
class ArduinoCodeActionProvider {
    constructor(extensionPath) {
        this._extensionPath = extensionPath;
    }

    async provideCodeActions(document, range, context, token) {
        const actions = [];

        // Quick fix for diagnostics
        for (const diagnostic of context.diagnostics) {
            if (diagnostic.source === 'arduino-copilot') {
                const fix = new vscode.CodeAction('Fix with AI', vscode.CodeActionKind.QuickFix);
                fix.command = {
                    title: 'Fix with AI',
                    command: 'arduino-co-pilot.improveCode'
                };
                fix.diagnostics = [diagnostic];
                actions.push(fix);
            }
        }

        // Add "Improve this code" action for selected text
        if (!range.isEmpty) {
            const improveAction = new vscode.CodeAction('Improve with AI', vscode.CodeActionKind.RefactorRewrite);
            improveAction.command = {
                title: 'Improve with AI',
                command: 'arduino-co-pilot.improveCode'
            };
            actions.push(improveAction);

            const explainAction = new vscode.CodeAction('Explain code', vscode.CodeActionKind.Empty);
            explainAction.command = {
                title: 'Explain code',
                command: 'arduino-co-pilot.explainCode'
            };
            actions.push(explainAction);
        }

        return actions;
    }
}

// Hover Provider
class ArduinoHoverProvider {
    constructor(extensionPath) {
        this._extensionPath = extensionPath;
    }

    async provideHover(document, position, token) {
        const config = vscode.workspace.getConfiguration('arduinoCoPilot');
        if (!config.get('enableHoverHelp', true)) {
            return;
        }

        const range = document.getWordRangeAtPosition(position);
        if (!range) return;

        const word = document.getText(range);
        
        // Only provide hover for Arduino-related functions/keywords
        const arduinoKeywords = ['pinMode', 'digitalWrite', 'digitalRead', 'analogWrite', 'analogRead', 
                                 'Serial', 'delay', 'millis', 'attachInterrupt', 'tone', 'noTone',
                                 'pulseIn', 'shiftOut', 'shiftIn', 'map', 'constrain', 'random'];
        
        if (!arduinoKeywords.includes(word)) {
            return;
        }

        try {
            const explanation = await runPythonScript(this._extensionPath, 'hover', word);
            if (explanation) {
                return new vscode.Hover(new vscode.MarkdownString(explanation));
            }
        } catch (error) {
            console.error('Hover error:', error);
        }
    }
}

// Helper function to analyze code and create diagnostics
async function analyzeDiagnostics(extensionPath, document) {
    const config = vscode.workspace.getConfiguration('arduinoCoPilot');
    if (!config.get('enableDiagnostics', true)) {
        return;
    }

    const code = document.getText();
    const result = await runPythonScript(extensionPath, 'diagnose', code);
    
    if (result) {
        try {
            const issues = JSON.parse(result);
            const diagnostics = issues.map(issue => {
                const line = issue.line || 0;
                const range = new vscode.Range(line, 0, line, 100);
                const diagnostic = new vscode.Diagnostic(range, issue.message, vscode.DiagnosticSeverity.Warning);
                diagnostic.source = 'arduino-copilot';
                return diagnostic;
            });
            diagnosticCollection.set(document.uri, diagnostics);
        } catch (e) {
            console.error('Failed to parse diagnostics:', e);
        }
    }
}

// Shared helper to run Python script
function runPythonScript(extensionPath, mode, input) {
    return new Promise((resolve, reject) => {
        const scriptPath = path.join(extensionPath, 'copilot_runner.py');
        const pythonProcess = spawn('python', [scriptPath, '--mode', mode, '--input', input]);
        
        let output = '';
        let error = '';

        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            error += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code === 0 && output) {
                resolve(output.trim());
            } else {
                reject(new Error(error || 'Python script failed'));
            }
        });

        // Timeout after 10 seconds
        setTimeout(() => {
            pythonProcess.kill();
            reject(new Error('Timeout'));
        }, 10000);
    });
}

module.exports = {
    activate
};