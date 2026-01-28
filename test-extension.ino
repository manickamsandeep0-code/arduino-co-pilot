// Arduino Co-Pilot Test File
// Open this file to test the extension features

/*
 * Test 1: Inline Completions
 * Start typing below and you should see AI suggestions
 */
void setup() {
  // Type: pinMode(13,
  // You should see AI suggest: OUTPUT); or similar
  
}

void loop() {
  // Type: digitalWrite
  // You should see AI complete the function call
  
}

/*
 * Test 2: Hover Documentation
 * Hover your mouse over these functions:
 */
void testHover() {
  pinMode(13, OUTPUT);      // Hover over "pinMode"
  digitalWrite(13, HIGH);   // Hover over "digitalWrite"
  delay(1000);              // Hover over "delay"
  analogRead(A0);           // Hover over "analogRead"
}

/*
 * Test 3: Code Improvements
 * Select the code below, right-click, choose "Arduino: Improve Selected Code"
 */
void inefficientCode() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}

/*
 * Test 4: Code Explanation
 * Select the code below, right-click, choose "Arduino: Explain Selected Code"
 */
void blinkLED() {
  pinMode(LED_BUILTIN, OUTPUT);
  while(true) {
    digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN));
    delay(500);
  }
}

/*
 * Test 5: Code Generation
 * Press Ctrl+Shift+P → "Show Arduino Co-Pilot"
 * Try these prompts:
 * - "control a servo motor"
 * - "read temperature from DHT11 sensor"
 * - "fade an LED using PWM"
 */

/*
 * Test 6: Diagnostics
 * Save this file (Ctrl+S)
 * Check the Problems panel (Ctrl+Shift+M)
 * The AI might suggest improvements
 */

// If all tests work, your Arduino Co-Pilot is ready! 🎉
