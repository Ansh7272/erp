const axios = require('axios');

const sendWhatsappSmsWithImage = async (phoneNo, booking_id, type = 'checkin') => {
    if (phoneNo.length !== 10) {
        return Promise.reject({
            status: false,
            message: "Please check arguments",
        });
    }

    const number = phoneNo;

    // Use localhost URL in development, production URL in production
    // Check if running on localhost (for local testing)
    const hostname = require('os').hostname().toLowerCase();
    const isLocalhost = hostname.includes('laptop') ||
                       hostname.includes('desktop') ||
                       hostname.includes('pc') ||
                       process.env.NODE_ENV === 'development' ||
                       require("../config/config").env === 'development' ||
                       !hostname.includes('kundalpur'); // If not production hostname

    const baseUrl = isLocalhost
        ? `http://localhost:4545`
        : 'https://kundalpur.techjainsupport.co.in';

    let imageUrl;
    let msg;

    // Set message and image path based on type
    if (type === 'checkin') {
        msg = `इस पावन-पुण्य धरा पर कुण्डलपुर कमेटी आपका हार्दिक स्वागत करती है ! भक्तामर विधान, पूज्य श्री  बड़ेबाबा जी का चरणाभिषेक एवं शांतिधारा प्रातः सात  बजे से प्रारंभ होती है, आप सपरिवार पधारकर पुण्यार्जन करें !`;
        imageUrl = `${baseUrl}/uploads/checkin/${booking_id}.png`;
    } else if (type === 'checkout') {
        msg = `दिगम्बर जैन सिद्धक्षेत्र कुण्डलगिरि कुण्डलपुर, दमोह में पधारने के लिए आपका बहुत-बहुत धन्यवाद`;
        imageUrl = `${baseUrl}/uploads/checkout/${booking_id}.png`;
    } else if (type === 'donation') {
        msg = `दिगम्बर जैन सिद्धक्षेत्र कुण्डलगिरि कुण्डलपुर में आपके दान के लिए धन्यवाद। आपके दान से यह पवित्र स्थान और अधिक सुंदर बन रहा है।`;
        imageUrl = `${baseUrl}/uploads/donation/${booking_id}.png`;
    } else {
        msg = `Receipt generated successfully`;
        imageUrl = `${baseUrl}/uploads/${type}/${booking_id}.png`;
    }

    // Some WhatsApp APIs don't support text + image together
    // For localhost testing, send text message with download link
    // For production, send only the image (no text)
    let apiUrl;
    if (isLocalhost) {
        // Local testing - send text message with download link
        const textMsg = `${msg}\n\n📄 Your ${type} receipt is ready! Download: ${imageUrl}`;
        const encodedTextMsg = encodeURIComponent(textMsg);
        apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}`;
        console.log(`📱 Local testing: Sending ${type} text message with download link`);
    } else {
        // Production - send only image (no text to avoid API conflicts)
        apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&media=image&url=${encodeURIComponent(imageUrl)}`;
        console.log(`📱 Production: Sending ${type} image only (no text)`);
    }

    try {
        const response = await axios.get(apiUrl);
        console.log('✅ WhatsApp API Response:', response.data);

        return {
            status: true,
            message: response.data,
            method: isLocalhost ? 'text-with-link' : 'image-url',
            imageUrl: imageUrl
        };

    } catch (error) {
        console.error('❌ Error sending WhatsApp with image:', error.message);

        // Fallback: try sending text message with download link
        try {
            console.log('📤 Attempting text fallback with download info...');

            const fallbackMsg = `${msg}\n\n📄 Your ${type} receipt: ${imageUrl}`;
            const encodedFallbackMsg = encodeURIComponent(fallbackMsg);

            const fallbackApiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedFallbackMsg}`;

            const response = await axios.get(fallbackApiUrl);
            console.log('✅ Text fallback WhatsApp Response:', response.data);

            return {
                status: true,
                message: response.data,
                method: 'text-fallback',
                downloadLink: imageUrl,
                error: error.message
            };
        } catch (fallbackError) {
            console.error('❌ Fallback also failed:', fallbackError.message);
            return Promise.reject({
                status: false,
                message: `Failed to send WhatsApp: ${error.message}. Fallback also failed: ${fallbackError.message}`,
            });
        }
    }
};

module.exports = { sendWhatsappSmsWithImage };
