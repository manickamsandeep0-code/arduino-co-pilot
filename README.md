# Arduino Co-Pilot 🤖

AI-powered coding assistant for Arduino development that works **100% offline**. Get intelligent code completions, diagnostics, quick fixes, and code generation using a local AI model.

## ✨ Features

### 🔮 Inline Code Completions
- Real-time AI-powered code suggestions as you type
- Context-aware completions for Arduino functions, variables, and patterns
- Press `Tab` or `Enter` to accept suggestions

![Inline Completion Demo](https://via.placeholder.com/600x200/1e1e1e/00ff00?text=Type+code+→+AI+suggests+completions)

### 📊 Code Diagnostics
- Automatic code analysis on file save
- AI identifies potential bugs, issues, and improvements
- View warnings in the Problems panel

### 🛠️ Quick Fixes & Code Actions
- Right-click selected code for AI improvements
- **Improve with AI**: Optimizes and fixes code
- **Explain code**: Get clear explanations of what code does
- Lightbulb 💡 quick fixes for diagnostics

### 📖 Hover Documentation
- Hover over Arduino functions for instant documentation
- Explains syntax, parameters, and usage
- Covers `pinMode`, `digitalWrite`, `analogWrite`, `Serial`, and more

### 💬 Chat Interface
- Generate complete Arduino projects from descriptions
- Example: "blink an LED on pin 13" → Full code + wiring instructions
- Command: `Ctrl+Shift+P` → "Show Arduino Co-Pilot"

## 🚀 Getting Started

### Prerequisites
1. **VS Code** 1.85.0 or higher
2. **Python** 3.8+ installed and in PATH
3. **llama-cpp-python** package:
   ```bash
   pip install llama-cpp-python
   ```

### Installation

#### Option 1: Install from VSIX
1. Download `arduino-co-pilot-1.0.0.vsix`
2. Open VS Code
3. Go to Extensions (`Ctrl+Shift+X`)
4. Click `...` menu → "Install from VSIX..."
5. Select the downloaded `.vsix` file

#### Option 2: Install from Source
1. Clone this repository
2. Open in VS Code
3. Press `F5` to run in Extension Development Host

### Setup
1. Download the **Phi-3-mini-4k-instruct.Q4_0.gguf** model
2. Place it in the extension directory
3. Update the model path in `copilot_runner.py`:
   ```python
   MODEL_PATH = "C:/path/to/Phi-3-mini-4k-instruct.Q4_0.gguf"
   ```
4. Open any `.ino` file and start coding!

## 📝 Usage

### Inline Completions
Just start typing in any `.ino` file. AI suggestions appear automatically.

### Code Improvements
1. Select code in your `.ino` file
2. Right-click → "Arduino: Improve Selected Code"
3. AI analyzes and improves the code

### Code Explanations
1. Select code
2. Right-click → "Arduino: Explain Selected Code"
3. View explanation in a dialog

### Generate New Code
1. Press `Ctrl+Shift+P`
2. Type "Show Arduino Co-Pilot"
3. Enter your request (e.g., "control a servo motor")
4. Get code + wiring instructions

## ⚙️ Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `arduinoCoPilot.enableInlineCompletion` | `true` | Enable/disable inline completions |
| `arduinoCoPilot.enableDiagnostics` | `true` | Enable/disable code analysis |
| `arduinoCoPilot.enableHoverHelp` | `true` | Enable/disable hover documentation |

Access via: **File → Preferences → Settings** → Search "Arduino Co-Pilot"

## 🔒 Privacy & Offline Operation

- **100% Offline**: All AI processing runs locally on your machine
- **No Internet Required**: No data sent to cloud services
- **No Telemetry**: Your code stays on your computer
- Uses local Phi-3 model via llama-cpp-python

## 🎯 Examples

**Generate LED Blink:**
```
Command Palette → "Show Arduino Co-Pilot"
Input: "blink an LED on pin 13"
Output: Complete code + wiring diagram
```

**Inline Completion:**
```cpp
void setup() {
  pinMode(13, OUTPUT);  // Type this
  digitalW              // AI suggests: digitalWrite(13, HIGH);
}
```

**Improve Code:**
```cpp
// Select this code:
delay(1000);
digitalWrite(13, HIGH);
delay(1000);
digitalWrite(13, LOW);

// Right-click → "Improve with AI"
// Result: Optimized with better practices
```

## 🐛 Troubleshooting

**Completions not appearing?**
- Ensure you're editing a `.ino` file
- Check setting `arduinoCoPilot.enableInlineCompletion` is `true`
- Type at least 2 characters for context

**Python errors?**
- Verify Python is in PATH: `python --version`
- Install dependencies: `pip install llama-cpp-python`
- Check model path in `copilot_runner.py`

**Slow performance?**
- First request loads the model (can take 5-10 seconds)
- Subsequent requests are much faster
- Adjust `n_threads` in `copilot_runner.py` based on your CPU

## 🔧 Technical Details

- **Language Model**: Phi-3-mini-4k-instruct (Quantized Q4_0)
- **Backend**: llama-cpp-python
- **Frontend**: VS Code Extension API
- **File Types**: Arduino `.ino` files (detected as C++)
- **Context Size**: 4096 tokens

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

## 🙏 Acknowledgments

- Built with [llama-cpp-python](https://github.com/abetlen/llama-cpp-python)
- Powered by Microsoft's [Phi-3](https://huggingface.co/microsoft/Phi-3-mini-4k-instruct) model
- Inspired by GitHub Copilot

---

**Made with ❤️ for the Arduino community**