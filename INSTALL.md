# Installation Guide

## Quick Install (Recommended)

1. **Install the VSIX package:**
   - Download `arduino-co-pilot-1.0.0.vsix`
   - Open VS Code
   - Press `Ctrl+Shift+X` to open Extensions
   - Click the `...` menu (top-right)
   - Select "Install from VSIX..."
   - Choose the downloaded file

2. **Install Python dependencies:**
   ```bash
   pip install llama-cpp-python
   ```

3. **Download the AI Model:**
   - Download [Phi-3-mini-4k-instruct.Q4_0.gguf](https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-gguf)
   - Place it in: `C:\Users\sandeep.m.k\Desktop\arduino-co-pilot\`
   - Or update the path in `copilot_runner.py`

4. **Start using:**
   - Open any `.ino` file
   - Start typing to see inline completions!

## Model Setup

The extension needs the Phi-3 model file. Update the path in `copilot_runner.py`:

```python
MODEL_PATH = "C:/path/to/your/Phi-3-mini-4k-instruct.Q4_0.gguf"
```

## Verify Installation

1. Open VS Code
2. Create a new file: `test.ino`
3. Start typing:
   ```cpp
   void setup() {
     pinMode
   ```
4. You should see AI completions appear!

## Troubleshooting

### Extension not activating?
- Check VS Code version is 1.85.0+
- Reload window: `Ctrl+Shift+P` → "Reload Window"

### No completions appearing?
- Verify Python is installed: `python --version`
- Check model path in `copilot_runner.py`
- Enable in settings: `arduinoCoPilot.enableInlineCompletion`

### Python errors?
```bash
pip install --upgrade llama-cpp-python
```

### Model not found?
- Check the file path in `copilot_runner.py` line 8
- Use forward slashes: `C:/path/to/model.gguf`
- Ensure the model file exists at that location

## Uninstall

1. Open Extensions (`Ctrl+Shift+X`)
2. Find "Arduino Co-Pilot"
3. Click gear icon → Uninstall
