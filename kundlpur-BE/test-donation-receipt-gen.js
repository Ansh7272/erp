// Test donation receipt generation
const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const puppeteer = require('puppeteer');
const { ToWords } = require('to-words');

// Test data for donation receipt
const testDonationData = {
  phoneNo: '8084100311',
  ReceiptNo: 'TEST_DON_001',
  manualItemDetails: {
    amount: 1100,
    type: 'सहस्त्रकूट जिनालय वेदी दान',
    remark: 'Test donation for Kundalpur',
    quantity: 1,
    size: 'Standard',
    unit: 'Unit',
    ChequeNo: null,
    itemType: 'दान'
  },
  id: 12345,
  name: 'Test Donor',
  address: 'Test Address, Test City',
  donation_date: new Date().toLocaleDateString('en-GB'),
  modeOfDonation: 1
};

async function testDonationReceiptGeneration() {
  console.log('🧪 Testing Donation Receipt Generation...\n');

  try {
    console.log('📄 Starting donation receipt generation...');

    // Path to donation receipt template
    const templatePath = path.join(__dirname, 'src/public/uploads/Receipt.html');

    // Check if template exists
    if (!fs.existsSync(templatePath)) {
      console.log('❌ Receipt.html template not found');
      return;
    }
    console.log('✅ Template found:', templatePath);

    // Prepare data for the template
    const receiptData = {
      phoneNo: testDonationData.phoneNo,
      ReceiptNo: testDonationData.ReceiptNo,
      amount: testDonationData.manualItemDetails.amount,
      id: testDonationData.id,
      name: testDonationData.name,
      address: testDonationData.address,
      donation_date: testDonationData.donation_date,
      ChequeNo: testDonationData.manualItemDetails.ChequeNo,
      size: testDonationData.manualItemDetails.size,
      itemType: testDonationData.manualItemDetails.itemType,
      quantity: testDonationData.manualItemDetails.quantity,
      modeOfDonation: testDonationData.modeOfDonation,
      type: "manual",
      unit: testDonationData.manualItemDetails.unit,
      manualItemDetails: testDonationData.manualItemDetails
    };

    console.log('📝 Rendering donation receipt template...');

    // Convert amount to words for the template
    const toWords = new ToWords({ localeCode: 'hi-IN' });
    const amountInWords = toWords.convert(receiptData.amount);

    const template = await ejs.renderFile(templatePath, {
      donationReceipt: receiptData, // Template expects donationReceipt object
      amount: amountInWords // Template also expects amount variable
    });

    console.log('📸 Preparing donation receipt screenshot...');
    const filename = path.resolve(__dirname, 'src/public/uploads/donation', `${testDonationData.ReceiptNo}.png`);

    // Ensure donation directory exists
    const donationDir = path.join(__dirname, 'src/public/uploads/donation');
    if (!fs.existsSync(donationDir)) {
      fs.mkdirSync(donationDir, { recursive: true });
      console.log('📁 Created donation directory');
    }

    // Launch Puppeteer and generate receipt
    console.log('🚀 Launching Puppeteer...');
    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    console.log('🌐 Creating browser context...');
    const context = await browser.createIncognitoBrowserContext();

    const page = await context.newPage();
    await page.setViewport({ width: 1500, height: 800 });

    console.log('📄 Loading receipt template...');
    const receiptUrl = `https://kundalpur.techjainsupport.co.in/uploads/Receipt.html`;
    await page.goto(receiptUrl, { waitUntil: 'networkidle0' });
    await page.setContent(template);

    console.log('📸 Capturing donation receipt screenshot...');
    await page.screenshot({
      path: filename,
      fullPage: true,
    });

    console.log('🧹 Cleaning up...');
    await context.close();
    await browser.close();

    // Check if file was created
    if (fs.existsSync(filename)) {
      const stats = fs.statSync(filename);
      console.log(`✅ Donation receipt generated successfully!`);
      console.log(`📁 File: ${filename}`);
      console.log(`📏 Size: ${stats.size} bytes`);
      console.log(`📅 Modified: ${stats.mtime}`);
    } else {
      console.log(`❌ File was not created: ${filename}`);
    }

    console.log('\n🎉 Donation receipt generation test completed successfully!');
    console.log('📱 The WhatsApp functionality will now send this receipt image!');

  } catch (error) {
    console.log('\n❌ Error during donation receipt generation:');
    console.log('💥 Error:', error.message);

    if (error.message.includes('EJS')) {
      console.log('🔧 EJS Template Error - check template variables');
    } else if (error.message.includes('browser')) {
      console.log('🔧 Puppeteer Error - check Chrome installation');
    } else {
      console.log('🔧 Other Error - check file paths and permissions');
    }
  }
}

testDonationReceiptGeneration();
