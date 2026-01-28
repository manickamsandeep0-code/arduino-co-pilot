@echo off
echo ========================================
echo Arduino Co-Pilot Installation Script
echo ========================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
)

echo [OK] Python found
python --version

:: Install Python dependencies
echo.
echo Installing Python dependencies...
pip install llama-cpp-python
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install llama-cpp-python
    pause
    exit /b 1
)

echo.
echo [OK] Dependencies installed successfully!

:: Check for model file
echo.
echo Checking for AI model...
if exist "Phi-3-mini-4k-instruct.Q4_0.gguf" (
    echo [OK] Model file found!
) else (
    echo [WARNING] Model file not found!
    echo.
    echo Please download the model file:
    echo 1. Visit: https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-gguf
    echo 2. Download: Phi-3-mini-4k-instruct-q4.gguf
    echo 3. Rename to: Phi-3-mini-4k-instruct.Q4_0.gguf
    echo 4. Place in this directory
    echo.
)

:: Check if VSIX file exists
echo.
if exist "arduino-co-pilot-1.0.0.vsix" (
    echo [OK] Extension package found!
    echo.
    echo ========================================
    echo Ready to install!
    echo ========================================
    echo.
    echo To install the extension:
    echo 1. Open VS Code
    echo 2. Press Ctrl+Shift+X
    echo 3. Click ... menu -^> Install from VSIX...
    echo 4. Select: arduino-co-pilot-1.0.0.vsix
    echo.
    echo OR run this command:
    echo code --install-extension arduino-co-pilot-1.0.0.vsix
    echo.
) else (
    echo [ERROR] arduino-co-pilot-1.0.0.vsix not found!
)

echo ========================================
echo Setup complete! Check messages above.
echo ========================================
pause
