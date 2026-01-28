import sys
import json
import argparse
import re
from llama_cpp import Llama

# --- IMPORTANT: This path must be updated by the end-user ---
MODEL_PATH = "C:/Users/sandeep.m.k/Desktop/arduino-co-pilot/Phi-3-mini-4k-instruct.Q4_0.gguf"

def generate_arduino_code(llm, prompt):
    """Generates the Arduino code with a new, stricter system prompt."""
    
    system_msg = """You are an expert Arduino code generator. Your primary goal is to generate code that directly and accurately solves the user's request.
Follow these rules strictly:
1.  **Stick to the Request:** The generated code MUST match the user's request exactly. If they ask to blink an LED, the code must only blink an LED. Do NOT use servo code for an LED request.
2.  **Use Simplest Method:** For simple tasks, use the most basic functions. For "blink an LED", use `digitalWrite()` and `delay()`. For "fade an LED", use `analogWrite()`.
3.  **Include Libraries ONLY When Needed:** Only add `#include` statements if the requested component requires them (e.g., `#include <Servo.h>` for a servo).
4.  **Correct Pin Usage:** Always use appropriate pins. For Arduino Uno, PWM for `analogWrite` is only on pins 3, 5, 6, 9, 10, and 11.
5.  **Complete Code:** The code must be complete with `void setup()` and `void loop()`.
"""
    
    response = llm.create_chat_completion(
        messages=[{"role": "system", "content": system_msg}, {"role": "user", "content": prompt}],
        max_tokens=500, temperature=0.1
    )
    generated_code = response['choices'][0]['message']['content'].strip()
    if generated_code.startswith("```"):
        generated_code = '\n'.join(generated_code.split('\n')[1:-1])
    return generated_code.strip()

def generate_connection_help(llm, code):
    """Generates specific connection instructions based on the provided code."""
    help_prompt = f"""Based on this Arduino code:
```cpp
{code}
Provide clear, concise, and specific connection instructions for this circuit as a bulleted list.

List exact components.

Give precise wiring instructions (e.g., "LED anode to Pin 13, cathode to 220-ohm resistor, other end of resistor to GND").

Mention important safety notes."""
    
    try:
        response = llm.create_chat_completion(
            messages=[
                {"role": "system", "content": "You are an electronics expert providing clear connection instructions for an Arduino project."},
                {"role": "user", "content": help_prompt}
            ],
            max_tokens=300,
            temperature=0.3
        )
        return response['choices'][0]['message']['content'].strip()
    except Exception as e:
        return f"⚠️ Couldn't generate connection help: {str(e)}"

def generate_inline_completion(llm, context):
    """Generate inline code completion based on context."""
    prompt = f"""Complete the following Arduino code. Provide ONLY the completion, no explanations:

{context}"""
    
    try:
        response = llm.create_chat_completion(
            messages=[
                {"role": "system", "content": "You are an Arduino code completion assistant. Complete code naturally and concisely. Return only the completion text."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=150,
            temperature=0.2,
            stop=["\n\n", "void ", "//"]
        )
        completion = response['choices'][0]['message']['content'].strip()
        # Clean up code blocks if present
        if completion.startswith("```"):
            completion = '\n'.join(completion.split('\n')[1:-1])
        return completion
    except Exception as e:
        return ""

def improve_code(llm, code):
    """Improve or fix the provided Arduino code."""
    prompt = f"""Analyze and improve this Arduino code. Fix bugs, optimize, and follow best practices. Return ONLY the improved code:

{code}"""
    
    try:
        response = llm.create_chat_completion(
            messages=[
                {"role": "system", "content": "You are an Arduino code expert. Improve code quality, fix bugs, and optimize. Return only clean code without markdown."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.1
        )
        improved = response['choices'][0]['message']['content'].strip()
        if improved.startswith("```"):
            improved = '\n'.join(improved.split('\n')[1:-1])
        return improved
    except Exception as e:
        return code

def explain_code(llm, code):
    """Explain what the code does."""
    prompt = f"""Explain what this Arduino code does in 2-3 clear sentences:

{code}"""
    
    try:
        response = llm.create_chat_completion(
            messages=[
                {"role": "system", "content": "You are an Arduino educator. Explain code clearly and concisely."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=200,
            temperature=0.3
        )
        return response['choices'][0]['message']['content'].strip()
    except Exception as e:
        return "Unable to generate explanation."

def provide_hover_help(llm, keyword):
    """Provide documentation for Arduino functions."""
    prompt = f"Explain the Arduino function '{keyword}' briefly: syntax, parameters, and use case. Keep it under 100 words."
    
    try:
        response = llm.create_chat_completion(
            messages=[
                {"role": "system", "content": "You are an Arduino documentation expert. Provide concise, accurate function documentation."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=150,
            temperature=0.2
        )
        return response['choices'][0]['message']['content'].strip()
    except Exception as e:
        return ""

def diagnose_code(llm, code):
    """Analyze code for potential issues."""
    prompt = f"""Analyze this Arduino code for issues, bugs, or improvements. Return a JSON array of issues in this format:
[{{"line": 5, "message": "Issue description"}}]

Code:
{code}

Return ONLY the JSON array, no other text."""
    
    try:
        response = llm.create_chat_completion(
            messages=[
                {"role": "system", "content": "You are an Arduino code analyzer. Identify issues and return them as JSON array."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=300,
            temperature=0.1
        )
        result = response['choices'][0]['message']['content'].strip()
        # Try to extract JSON if wrapped in code blocks
        if "```" in result:
            result = re.search(r'\[.*\]', result, re.DOTALL)
            if result:
                result = result.group(0)
        return result
    except Exception as e:
        return "[]"

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", help="Operation mode: generate, complete, improve, explain, hover, diagnose", default="generate")
    parser.add_argument("--input", help="Input text (prompt or code)", default="")
    parser.add_argument("--stdin", action="store_true", help="Read input from stdin")
    # Keep old argument for backward compatibility
    parser.add_argument("prompt", nargs="?", help="The prompt for generation mode", default="")
    args = parser.parse_args()

    # Determine input source
    if args.stdin:
        input_text = sys.stdin.read().strip()
    elif args.input:
        input_text = args.input
    else:
        input_text = args.prompt

    try:
        llm_instance = Llama(model_path=MODEL_PATH, n_ctx=4096, n_threads=6, n_batch=512, use_mlock=True, verbose=False)
        
        if args.mode == "generate":
            arduino_code = generate_arduino_code(llm_instance, input_text)
            connection_instructions = generate_connection_help(llm_instance, arduino_code)
            output_data = {
                "code": arduino_code,
                "help": connection_instructions
            }
            print(json.dumps(output_data))
        
        elif args.mode == "complete":
            completion = generate_inline_completion(llm_instance, input_text)
            print(completion)
        
        elif args.mode == "improve":
            improved = improve_code(llm_instance, input_text)
            print(improved)
        
        elif args.mode == "explain":
            explanation = explain_code(llm_instance, input_text)
            print(explanation)
        
        elif args.mode == "hover":
            help_text = provide_hover_help(llm_instance, input_text)
            print(help_text)
        
        elif args.mode == "diagnose":
            issues = diagnose_code(llm_instance, input_text)
            print(issues)

    except Exception as e:
        if args.mode == "generate":
            error_data = {
                "code": f"// An error occurred: {str(e)}",
                "help": "Could not generate help due to an error."
            }
            print(json.dumps(error_data))
        else:
            print(f"Error: {str(e)}", file=sys.stderr)
            sys.exit(1)