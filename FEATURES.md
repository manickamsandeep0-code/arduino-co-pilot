# Arduino Co-Pilot - AI Features

## 🚀 New AI-Powered Features

### 1. **Inline Code Completions** (Auto-activates)
- **What it does**: As you type in `.ino` files, the AI suggests code completions in real-time
- **How to use**: Just start typing - suggestions appear automatically in gray text
- **Accept**: Press `Tab` or `Enter` to accept the suggestion
- **Toggle**: Set `arduinoCoPilot.enableInlineCompletion` to `false` in settings to disable

### 2. **Hover Documentation** 
- **What it does**: Explains Arduino functions when you hover over them
- **How to use**: Hover your mouse over Arduino functions like `pinMode`, `digitalWrite`, etc.
- **Supported functions**: pinMode, digitalWrite, digitalRead, analogWrite, analogRead, Serial, delay, millis, and more
- **Toggle**: Set `arduinoCoPilot.enableHoverHelp` to `false` in settings to disable

### 3. **Code Diagnostics** (Auto-runs on save)
- **What it does**: Analyzes your Arduino code for potential issues and bugs
- **How to use**: Save your `.ino` file - issues appear as yellow warnings
- **View issues**: Check the Problems panel (View → Problems)
- **Toggle**: Set `arduinoCoPilot.enableDiagnostics` to `false` in settings to disable

### 4. **Quick Fixes & Code Actions** 
- **What it does**: AI-powered code improvements and fixes
- **How to use**:
  1. Select code you want to improve
  2. Right-click → "Arduino: Improve Selected Code"
  3. Or click the lightbulb 💡 icon → "Improve with AI"
- **Available actions**:
  - **Improve with AI**: Optimizes and fixes the selected code
  - **Explain code**: Shows what the selected code does

### 5. **Context Menu Commands**
Available when you right-click on selected code in `.ino` files:
- **Arduino: Improve Selected Code** - Refactors and optimizes
- **Arduino: Explain Selected Code** - Shows explanation dialog

### 6. **Original Chat Interface**
- **Command**: `Ctrl+Shift+P` → "Show Arduino Co-Pilot"
- **What it does**: Opens chat panel for generating new Arduino code from descriptions
- **Example**: Type "blink an LED on pin 13" → generates complete code + wiring instructions

## ⚙️ Settings

Access via: File → Preferences → Settings → Search "Arduino Co-Pilot"

| Setting | Default | Description |
|---------|---------|-------------|
| `arduinoCoPilot.enableInlineCompletion` | `true` | Enable/disable inline completions |
| `arduinoCoPilot.enableDiagnostics` | `true` | Enable/disable code analysis on save |
| `arduinoCoPilot.enableHoverHelp` | `true` | Enable/disable hover documentation |

## 🎯 Quick Usage Tips

1. **For completions**: Type naturally and wait ~1 second for suggestions
2. **For fixes**: Select buggy code → Right-click → "Improve with AI"
3. **For learning**: Hover over Arduino functions to learn what they do
4. **For debugging**: Save your file and check the Problems panel for AI suggestions

## 🔧 Technical Notes

- All AI processing runs **locally** using the Phi-3 model
- **No internet required** - completely offline
- First use might be slow as the model loads into memory
- Subsequent requests are faster (model stays loaded)

## 🐛 Troubleshooting

**Inline completions not working?**
- Check the setting is enabled
- Make sure you're in a `.ino` file
- Try typing a bit more context (at least 2 characters)

**Python errors?**
- Ensure Python is installed and in PATH
- Install required package: `pip install llama-cpp-python`
- Check model path in `copilot_runner.py`

**Slow responses?**
- First request loads the model (takes time)
- Consider reducing `n_threads` in Python script if too slow
- Or increase if you have more CPU cores available
