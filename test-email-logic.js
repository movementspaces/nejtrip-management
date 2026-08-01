import { readFileSync } from 'fs';
const content = readFileSync('src/main.jsx', 'utf-8');
const match = content.match(/function buildInvoiceEmailHTML[\s\S]*?return `<!DOCTYPE html>[\s\S]*?<\/html>`;\n}/);
if (match) {
  const func = match[0];
  const evalFunc = new Function('data', 'type', func.replace('function buildInvoiceEmailHTML(data, type) {', '') + '\nreturn buildInvoiceEmailHTML(data, type);');
  try {
    const html = evalFunc({
      participantEmail: 'test@example.com',
      participantName: 'Test',
      tripName: 'Test Trip',
      totalAmount: 1000,
      basePackagePrice: 1000,
      additionalCharges: []
    }, 'LUNAS');
    console.log('Success!', html.length, 'chars');
  } catch (e) {
    console.log('Error:', e.message);
  }
} else {
  console.log('Function not found');
}
