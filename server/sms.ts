
/**
 * Simulates sending an SMS by logging to the console.
 * In a real application, this would integrate with an SMS provider like Twilio or SNS.
 */
export async function sendSMS(to: string, message: string): Promise<boolean> {
  // Simulate delay
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log('\n\n\n');
  console.log('****************************************************************');
  console.log('   [WHATSAPP MESSAGE SENT (SIMULATION)]   ');
  console.log('****************************************************************');
  console.log(`To: ${to}`);
  console.log(`Message: ${message}`);
  console.log('****************************************************************');
  console.log('Note: To send real WhatsApp messages, integration with Twilio/Meta API is required.');
  console.log('****************************************************************\n\n\n');

  return true;
}
