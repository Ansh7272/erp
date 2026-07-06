// // const axios = require("axios");
// // const config = require("../config/config");

// // const sendWhatsappSms = async (phoneNo, ReceiptNo, amount, id, name, address, date, ChequeNo, size, itemType, quantity, modeOfDonation, type, unit) => {
// //     console.log("phone number ", phoneNo);
// //     // if (phoneNo.length !== 10) {
// //     //     return Promise.reject({
// //     //         status: false,
// //     //         message: "Please check arguments",
// //     //     });
// //     // }
// //     const sanitizedPhoneNo = String(phoneNo)
// //         .replace(/\D/g, '')       // Remove all non-digit characters (+91, spaces)
// //         .replace(/^91/, '')       // Remove leading '91' (India country code)
// //         .slice(0, 10);            // Ensure max 10 digits

// //     console.log("Sanitized phone number:", sanitizedPhoneNo);
// //     // Validate if it's exactly 10 digits
// //     if (sanitizedPhoneNo.length !== 10) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Phone number must be 10 digits (after removing +91/spaces)",
// //         });
// //     }

// //     const number = sanitizedPhoneNo;

// //     // Use localhost URL in development, production URL in production
// //     // Check if running on localhost (for local testing)
// //     const hostname = require('os').hostname().toLowerCase();
// //     console.log('🔍 DEBUG - Actual hostname:', hostname); // Debug log

// //     // Better environment detection
// //     let isLocalhost = hostname.includes('localhost') ||
// //                       hostname.includes('127.0.0.1') ||
// //                       hostname.includes('.local') ||
// //                       process.env.NODE_ENV === 'development' ||
// //                       config.env === 'development' ||
// //                       hostname.includes('desktop') ||
// //                       hostname.includes('laptop');

// //     // Production check - more reliable
// //     const isProduction = process.env.NODE_ENV === 'production' ||
// //                         config.env === 'production' ||
// //                         hostname.includes('techjainsupport') ||
// //                         hostname.includes('kundalpur');

// //     // Update isLocalhost based on production check
// //     isLocalhost = !isProduction;
// //     console.log('🔍 DEBUG - isLocalhost:', isLocalhost, 'NODE_ENV:', process.env.NODE_ENV);

// //     const baseUrl = isLocalhost
// //         ? `http://localhost:${config.port || 4545}`
// //         : 'https://kundalpur.techjainsupport.co.in';

// //     const imageUrl = `${baseUrl}/uploads/donation/${ReceiptNo}.png`;
// //     // Create donation message
// //     const msg = `।। सादर जय जिनेन्द्र ।।
// //     Receipt No. ${ReceiptNo}
// //     Date: ${date}
// //     Amount Rs ${amount}
// //     Name: ${name}
// //     Address: ${address}

// //     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

// //     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
// //     https://www.youtube.com/@ShreeBadeBaba

// //     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
// //     https://shreebadebaba.techjainsupport.co.in/

// //     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
// //     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
// //     आवास/धर्मशाला हेतु - 7771834880`;

// //     // Some WhatsApp APIs don't support text + image together
// //     // For localhost testing, send text message with download link
// //     // For production, send only the image (no text)
// //     let apiUrl;
// //     if (isLocalhost) {
// //         console.log('📱 Local testing: Sending donation text message with download link');
// //         const textMsg = `${msg}\n\n📄 Your donation receipt is ready! Download: ${imageUrl}`;
// //         const encodedTextMsg = encodeURIComponent(textMsg);
// //         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}`;
// //     } else {
// //         console.log('📱 Production: Sending donation image only (no text)');
// //         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&media=image&url=${encodeURIComponent(imageUrl)}`;
// //     }

// //     try {
// //         const response = await axios.get(apiUrl);
// //         console.log('SMS sent successfully:', response.data);
// //         return {
// //             status: true,
// //             message: response.data,
// //         };
// //     } catch (error) {
// //         console.error('Error sending SMS:', error.message);
// //         return Promise.reject({
// //             status: false,
// //             message: error.message,
// //         });
// //     }
// //     if (modeOfDonation === '3') {
// //         const msg = `।। सादर जय जिनेन्द्र ।।
// //     Receipt No. ${ReceiptNo}
// //     Date: ${date}
// //     Amount Rs ${amount}
// //     Cheque No. - ${ChequeNo}
// //     Name: ${name}
// //     Address: ${address}

// //     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

// //     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
// //     https://www.youtube.com/@ShreeBadeBaba

// //     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
// //     https://shreebadebaba.techjainsupport.co.in/

// //     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
// //     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
// //     आवास/धर्मशाला हेतु - 7771834880`;

// //         const encodedMsg = encodeURIComponent(msg);
// //         if (type === 'manual') {
// //             // Image removed temporarily - Puppeteer not generating images
// //             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //             try {
// //                 const response = await axios.get(apiUrl);
// //                 console.log('SMS sent successfully:', response.data);
// //                 return {
// //                     status: true,
// //                     message: response.data,
// //                 };
// //             } catch (error) {
// //                 console.error('Error sending SMS:', error.message);
// //                 return Promise.reject({
// //                     status: false,
// //                     message: error.message,
// //                 });
// //             }
// //         } else if (type === 'electronic') {
// //             // Image removed temporarily - Puppeteer not generating images
// //             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //             try {
// //                 const response = await axios.get(apiUrl);
// //                 console.log('SMS sent successfully:', response.data);
// //                 return {
// //                     status: true,
// //                     message: response.data,
// //                 };
// //             } catch (error) {
// //                 console.error('Error sending SMS:', error.message);
// //                 return Promise.reject({
// //                     status: false,
// //                     message: error.message,
// //                 });
// //             }
// //         }
// //     }
// //     if (modeOfDonation === '4') {
// //         const msg = `।। सादर जय जिनेन्द्र ।।
// //     Receipt No. ${ReceiptNo}
// //     Date: ${date}
// //     Item: ${itemType}
// //     Quantity: ${quantity}
// //     Size: ${size} ${unit}
// //     Name: ${name}
// //     Address: ${address}

// //     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

// //     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
// //     https://www.youtube.com/@ShreeBadeBaba

// //     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
// //     https://shreebadebaba.techjainsupport.co.in/

// //     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
// //     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
// //     आवास/धर्मशाला हेतु - 7771834880`;

// //         const encodedMsg = encodeURIComponent(msg);
// //         if (type === 'manual') {
// //             // Image removed temporarily - Puppeteer not generating images
// //             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //             try {
// //                 const response = await axios.get(apiUrl);
// //                 console.log('SMS sent successfully:', response.data);
// //                 return {
// //                     status: true,
// //                     message: response.data,
// //                 };
// //             } catch (error) {
// //                 console.error('Error sending SMS:', error.message);
// //                 return Promise.reject({
// //                     status: false,
// //                     message: error.message,
// //                 });
// //             }
// //         } else if (type === 'electronic') {
// //             // Image removed temporarily - Puppeteer not generating images
// //             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
// //             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //             try {
// //                 const response = await axios.get(apiUrl);
// //                 console.log('SMS sent successfully:', response.data);
// //                 return {
// //                     status: true,
// //                     message: response.data,
// //                 };
// //             } catch (error) {
// //                 console.error('Error sending SMS:', error.message);
// //                 return Promise.reject({
// //                     status: false,
// //                     message: error.message,
// //                 });
// //             }
// //         }
// //     }
// // };

// // const sendOnlineWhatsappSms = async (phoneNo, ReceiptNo, amount, id, name, address, date, ChequeNo, chequeDate, modeOfDonation, type) => {
// //     if (phoneNo.length !== 10) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Please check arguments",
// //         });
// //     }

// //     const number = phoneNo;
// //     if (modeOfDonation === 'ONLINE') {
// //         const msg = `।। सादर जय जिनेन्द्र ।।
// //     Receipt No. ${ReceiptNo}
// //     Date: ${date}
// //     Amount Rs ${amount}
// //     Name: ${name}
// //     Address: ${address}

// //     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

// //     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
// //     https://www.youtube.com/@ShreeBadeBaba

// //     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
// //     https://shreebadebaba.techjainsupport.co.in/

// //     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
// //     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
// //     आवास/धर्मशाला हेतु - 7771834880`;

// //         const encodedMsg = encodeURIComponent(msg);
// //         // Image removed temporarily - Puppeteer not generating images
// //         // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
// //         // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
// //         const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //         try {
// //             const response = await axios.get(apiUrl);
// //             console.log('SMS sent successfully:', response.data);
// //             return {
// //                 status: true,
// //                 message: response.data,
// //             };
// //         } catch (error) {
// //             console.error('Error sending SMS:', error.message);
// //             return Promise.reject({
// //                 status: false,
// //                 message: error.message,
// //             });
// //         }

// //     }
// //     if (modeOfDonation === 'CHEQUE') {
// //         const msg = `।। सादर जय जिनेन्द्र ।।
// //     Receipt No. ${ReceiptNo}
// //     Date: ${chequeDate}
// //     Amount Rs ${amount}
// //     Cheque No. - ${ChequeNo}
// //     Name: ${name}
// //     Address: ${address}

// //     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

// //     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
// //     https://www.youtube.com/@ShreeBadeBaba

// //     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
// //     https://shreebadebaba.techjainsupport.co.in/

// //     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
// //     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
// //     आवास/धर्मशाला हेतु - 7771834880`;

// //         const encodedMsg = encodeURIComponent(msg);
// //         // Image removed temporarily - Puppeteer not generating images
// //         // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
// //         // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
// //         const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //         try {
// //             const response = await axios.get(apiUrl);
// //             console.log('SMS sent successfully:', response.data);
// //             return {
// //                 status: true,
// //                 message: response.data,
// //             };
// //         } catch (error) {
// //             console.error('Error sending SMS:', error.message);
// //             return Promise.reject({
// //                 status: false,
// //                 message: error.message,
// //             });
// //         }
// //     }
// // };

// // const sendCustomWhatsappSms = async (phoneNumbers, message, media, url) => {

// //     if (!Array.isArray(phoneNumbers)) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Please provide an array of phone numbers"
// //         });
// //     }

// //     const invalidPhoneNumbers = phoneNumbers.some(phoneNo => phoneNo.length !== 12);

// //     if (invalidPhoneNumbers) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Please add the prefix of 91 or check the mobile number"
// //         });
// //     }

// //     const postdata = {
// //         contact: phoneNumbers.map(phoneNo => ({
// //             number: phoneNo,
// //             message: message,
// //             media: media,
// //             url: url
// //         }))
// //     }

// //     const apiUrl = 'https://login.shribalajimessage.com/api/whatsapp/send';
// //     const apiKey = 'bab3cfc3-4c28-4d14-ba8e-ce24124f1f09';

// //     const headers = {
// //         'Api-key': apiKey,
// //         'Content-Type': 'application/json'
// //     };

// //     try {
// //         const response = await axios.get(apiUrl, postdata, { headers });
// //         console.log('SMS sent successfully:', response.data);
// //         return {
// //             status: true,
// //             data: response.data,
// //         };
// //     } catch (error) {
// //         console.error('Error sending SMS:', error.message);
// //         return Promise.reject({
// //             status: false,
// //             message: error.message,
// //         });
// //     }
// // };

// // const checkinWhatsappSms = async (phoneNo, booking_id) => {
// //     if (phoneNo.length !== 10) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Please check arguments",
// //         });
// //     }

// //     const number = phoneNo;
// //     const msg = `इस पावन-पुण्य धरा पर कुण्डलपुर कमेटी आपका हार्दिक स्वागत करती है ! भक्तामर विधान, पूज्य श्री  बड़ेबाबा जी का चरणाभिषेक एवं शांतिधारा प्रातः सात  बजे से प्रारंभ होती है, आप सपरिवार पधारकर पुण्यार्जन करें !`
// //     const encodedMsg = encodeURIComponent(msg);

// //     // Use localhost URL in development, production URL in production
// //     // Check if running on localhost (for local testing)
// //     const isLocalhost = require('os').hostname().toLowerCase().includes('localhost') ||
// //                        require('os').hostname() === 'DESKTOP' ||
// //                        process.env.NODE_ENV === 'development' ||
// //                        config.env === 'development';

// //     const baseUrl = isLocalhost
// //         ? `http://localhost:${config.port || 4545}`
// //         : 'https://kundalpur.techjainsupport.co.in';

// //     // const imageUrl = `${baseUrl}/uploads/images/checkin/${booking_id}.png`;

// //     const imageUrl = `${baseUrl}/uploads/checkin/${booking_id}.png`;



// //     // Some WhatsApp APIs don't support text + image together
// //     // For localhost testing, send text message with download link
// //     // For production, send only the image (no text)
// //     let apiUrl;
// //     if (isLocalhost) {
// //         // Local testing - send text message with receipt download link
// //         const textMsg = `${msg}\n\n📄 Your receipt is ready! Download: ${imageUrl}`;
// //         const encodedTextMsg = encodeURIComponent(textMsg);
// //         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}`;
// //         console.log('📱 Local testing: Sending text message with download link');
// //     } else {
// //         // Production - send only image (no text to avoid API conflicts)
// //         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&media=image&url=${encodeURIComponent(imageUrl)}`;
// //         console.log('📱 Production: Sending image only (no text)');
// //     }
// //     try {
// //         const response = await axios.get(apiUrl);
// //         console.log('SMS sent successfully:', response.data);
// //         return {
// //             status: true,
// //             message: response.data,
// //         };
// //     } catch (error) {
// //         console.error('Error sending SMS:', error.message);
// //         return Promise.reject({
// //             status: false,
// //             message: error.message,
// //         });
// //     }
// // };

// // const checkoutWhatsappSms = async (phoneNo, booking_id) => {
// //     if (phoneNo.length !== 10) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Please check arguments",
// //         });
// //     }

// //     const number = phoneNo;
// //     const msg = `दिगम्बर जैन सिद्धक्षेत्र कुण्डलगिरि कुण्डलपुर, दमोह में पधारने के लिए आपका बहुत-बहुत धन्यवाद`

// //     // Use localhost URL in development, production URL in production
// //     // Check if running on localhost (for local testing)
// //     const hostname = require('os').hostname().toLowerCase();
// //     const isLocalhost = hostname.includes('laptop') ||
// //                        hostname.includes('desktop') ||
// //                        hostname.includes('pc') ||
// //                        process.env.NODE_ENV === 'development' ||
// //                        config.env === 'development' ||
// //                        !hostname.includes('kundalpur'); // If not production hostname

// //     const baseUrl = isLocalhost
// //         ? `http://localhost:${config.port || 4545}`
// //         : 'https://kundalpur.techjainsupport.co.in';

// //     const imageUrl = `${baseUrl}/uploads/checkout/${booking_id}.png`;

// //     // Some WhatsApp APIs don't support text + image together
// //     // For localhost testing, send text message with download link
// //     // For production, send only the image (no text)
// //     let apiUrl;
// //     if (isLocalhost) {
// //         // Local testing - send text message with receipt download link
// //         const textMsg = `${msg}\n\n📄 Your checkout receipt is ready! Download: ${imageUrl}`;
// //         const encodedTextMsg = encodeURIComponent(textMsg);
// //         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}`;
// //         console.log('📱 Local testing: Sending checkout text message with download link');
// //     } else {
// //         // Production - send only image (no text to avoid API conflicts)
// //         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&media=image&url=${encodeURIComponent(imageUrl)}`;
// //         console.log('📱 Production: Sending checkout image only (no text)');
// //     }

// //     try {
// //         const response = await axios.get(apiUrl);
// //         console.log('SMS sent successfully:', response.data);
// //         return {
// //             status: true,
// //             message: response.data,
// //         };
// //     } catch (error) {
// //         console.error('Error sending SMS:', error.message);
// //         return Promise.reject({
// //             status: false,
// //             message: error.message,
// //         });
// //     }
// // };

// // const bhojnalayWhatsappSms = async (phoneNo, bookingId) => {
// //     if (phoneNo.length !== 10) {
// //         return Promise.reject({
// //             status: false,
// //             message: "Please check arguments",
// //         });
// //     }

// //     const number = phoneNo;
// //     const msg = `Thank-you For Ordering. Your Receipt No. is ${bookingId}`
// //     const encodedMsg = encodeURIComponent(msg);
// //     // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2`;
// //     const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

// //     try {
// //         const response = await axios.get(apiUrl);
// //         console.log('SMS sent successfully:', response.data);
// //         return {
// //             status: true,
// //             message: response.data,
// //         };
// //     } catch (error) {
// //         console.error('Error sending SMS:', error.message);
// //         return Promise.reject({
// //             status: false,
// //             message: error.message,
// //         });
// //     }
// // }

// // module.exports = { sendWhatsappSms, sendOnlineWhatsappSms, sendCustomWhatsappSms, checkinWhatsappSms, checkoutWhatsappSms, bhojnalayWhatsappSms };




// const axios = require("axios");
// const config = require("../config/config");

// const sendWhatsappSms = async (phoneNo, ReceiptNo, amount, id, name, address, date, ChequeNo, size, itemType, quantity, modeOfDonation, type, unit) => {
//     console.log("phone number ", phoneNo);
//     // if (phoneNo.length !== 10) {
//     //     return Promise.reject({
//     //         status: false,
//     //         message: "Please check arguments",
//     //     });
//     // }
//     const sanitizedPhoneNo = String(phoneNo)
//         .replace(/\D/g, '')       // Remove all non-digit characters (+91, spaces)
//         .replace(/^91/, '')       // Remove leading '91' (India country code)
//         .slice(0, 10);            // Ensure max 10 digits

//     console.log("Sanitized phone number:", sanitizedPhoneNo);
//     // Validate if it's exactly 10 digits
//     if (sanitizedPhoneNo.length !== 10) {
//         return Promise.reject({
//             status: false,
//             message: "Phone number must be 10 digits (after removing +91/spaces)",
//         });
//     }

//     const number = sanitizedPhoneNo;

//     // Use localhost URL in development, production URL in production
//     // Check if running on localhost (for local testing)
//     const hostname = require('os').hostname().toLowerCase();
//     console.log('🔍 DEBUG - Actual hostname:', hostname); // Debug log

//     // Better environment detection
//     let isLocalhost = hostname.includes('localhost') ||
//                       hostname.includes('127.0.0.1') ||
//                       hostname.includes('.local') ||
//                       process.env.NODE_ENV === 'development' ||
//                       config.env === 'development' ||
//                       hostname.includes('desktop') ||
//                       hostname.includes('laptop');

//     // Production check - more reliable
//     const isProduction = process.env.NODE_ENV === 'production' ||
//                         config.env === 'production' ||
//                         hostname.includes('techjainsupport') ||
//                         hostname.includes('kundalpur');

//     // Update isLocalhost based on production check
//     isLocalhost = !isProduction;
//     console.log('🔍 DEBUG - isLocalhost:', isLocalhost, 'NODE_ENV:', process.env.NODE_ENV);

//     const baseUrl = isLocalhost
//         ? `http://localhost:${config.port || 4545}`
//         : 'https://kundalpur.techjainsupport.co.in';

//     const imageUrl = `${baseUrl}/uploads/donation/${ReceiptNo}.png`;
//     // Create donation message
//     const msg = `।। सादर जय जिनेन्द्र ।।
//     Receipt No. ${ReceiptNo}
//     Date: ${date}
//     Amount Rs ${amount}
//     Name: ${name}
//     Address: ${address}

//     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

//     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
//     https://www.youtube.com/@ShreeBadeBaba

//     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
//     https://shreebadebaba.techjainsupport.co.in/

//     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
//     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
//     आवास/धर्मशाला हेतु - 7771834880`;

//     // Some WhatsApp APIs don't support text + image together
//     // For localhost testing, send text message with download link
//     // For production, send only the image (no text)
//     let apiUrl;


//     if (isLocalhost) {
//         console.log('📱 Local testing: Sending donation text message with download link');
//         const textMsg = `${msg}\n\n📄 Your donation receipt is ready! Download: ${imageUrl}`;
//         const encodedText = encodeURIComponent(textMsg);
//         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedText}`;
//     } else {
//         console.log('📱 Production: Sending donation image only (no text)');
//       //  apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}&media=image&url=${encodeURIComponent(imageUrl)}`;
//       //apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${msg}&media=image&url=${imageUrl}`;
// 		// For production - send the message + image
// const encodedTextMsg = encodeURIComponent(msg); // Encode just the message
// apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}&media=image&url=${imageUrl}`;

//     }

//     try {
//         const response = await axios.get(apiUrl);
//         console.log('SMS sent successfully:', response.data);
//         return {
//             status: true,
//             message: response.data,
//         };
//     } catch (error) {
//         console.error('Error sending SMS:', error.message);
//         return Promise.reject({
//             status: false,
//             message: error.message,
//         });
//     }
//     if (modeOfDonation === '3') {
//         const msg = `।। सादर जय जिनेन्द्र ।।
//     Receipt No. ${ReceiptNo}
//     Date: ${date}
//     Amount Rs ${amount}
//     Cheque No. - ${ChequeNo}
//     Name: ${name}
//     Address: ${address}

//     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

//     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
//     https://www.youtube.com/@ShreeBadeBaba

//     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
//     https://shreebadebaba.techjainsupport.co.in/

//     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
//     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
//     आवास/धर्मशाला हेतु - 7771834880`;

//         const encodedMsg = encodeURIComponent(msg);
//         if (type === 'manual') {
//             // Image removed temporarily - Puppeteer not generating images
//             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//             try {
//                 const response = await axios.get(apiUrl);
//                 console.log('SMS sent successfully:', response.data);
//                 return {
//                     status: true,
//                     message: response.data,
//                 };
//             } catch (error) {
//                 console.error('Error sending SMS:', error.message);
//                 return Promise.reject({
//                     status: false,
//                     message: error.message,
//                 });
//             }
//         } else if (type === 'electronic') {
//             // Image removed temporarily - Puppeteer not generating images
//             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//             try {
//                 const response = await axios.get(apiUrl);
//                 console.log('SMS sent successfully:', response.data);
//                 return {
//                     status: true,
//                     message: response.data,
//                 };
//             } catch (error) {
//                 console.error('Error sending SMS:', error.message);
//                 return Promise.reject({
//                     status: false,
//                     message: error.message,
//                 });
//             }
//         }
//     }
//     if (modeOfDonation === '4') {
//         const msg = `।। सादर जय जिनेन्द्र ।।
//     Receipt No. ${ReceiptNo}
//     Date: ${date}
//     Item: ${itemType}
//     Quantity: ${quantity}
//     Size: ${size} ${unit}
//     Name: ${name}
//     Address: ${address}

//     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

//     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
//     https://www.youtube.com/@ShreeBadeBaba

//     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
//     https://shreebadebaba.techjainsupport.co.in/

//     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
//     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
//     आवास/धर्मशाला हेतु - 7771834880`;

//         const encodedMsg = encodeURIComponent(msg);
//         if (type === 'manual') {
//             // Image removed temporarily - Puppeteer not generating images
//             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//             try {
//                 const response = await axios.get(apiUrl);
//                 console.log('SMS sent successfully:', response.data);
//                 return {
//                     status: true,
//                     message: response.data,
//                 };
//             } catch (error) {
//                 console.error('Error sending SMS:', error.message);
//                 return Promise.reject({
//                     status: false,
//                     message: error.message,
//                 });
//             }
//         } else if (type === 'electronic') {
//             // Image removed temporarily - Puppeteer not generating images
//             // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image1/${id}.png`;
//             const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//             try {
//                 const response = await axios.get(apiUrl);
//                 console.log('SMS sent successfully:', response.data);
//                 return {
//                     status: true,
//                     message: response.data,
//                 };
//             } catch (error) {
//                 console.error('Error sending SMS:', error.message);
//                 return Promise.reject({
//                     status: false,
//                     message: error.message,
//                 });
//             }
//         }
//     }
// };

// const sendOnlineWhatsappSms = async (phoneNo, ReceiptNo, amount, id, name, address, date, ChequeNo, chequeDate, modeOfDonation, type) => {
//     if (phoneNo.length !== 10) {
//         return Promise.reject({
//             status: false,
//             message: "Please check arguments",
//         });
//     }

//     const number = phoneNo;
//     if (modeOfDonation === 'ONLINE') {
//         const msg = `।। सादर जय जिनेन्द्र ।।
//     Receipt No. ${ReceiptNo}
//     Date: ${date}
//     Amount Rs ${amount}
//     Name: ${name}
//     Address: ${address}

//     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

//     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
//     https://www.youtube.com/@ShreeBadeBaba

//     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
//     https://shreebadebaba.techjainsupport.co.in/

//     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
//     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
//     आवास/धर्मशाला हेतु - 7771834880`;

//         const encodedMsg = encodeURIComponent(msg);
//         // Image removed temporarily - Puppeteer not generating images
//         // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
//         // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
//         const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//         try {
//             const response = await axios.get(apiUrl);
//             console.log('SMS sent successfully:', response.data);
//             return {
//                 status: true,
//                 message: response.data,
//             };
//         } catch (error) {
//             console.error('Error sending SMS:', error.message);
//             return Promise.reject({
//                 status: false,
//                 message: error.message,
//             });
//         }

//     }
//     if (modeOfDonation === 'CHEQUE') {
//         const msg = `।। सादर जय जिनेन्द्र ।।
//     Receipt No. ${ReceiptNo}
//     Date: ${chequeDate}
//     Amount Rs ${amount}
//     Cheque No. - ${ChequeNo}
//     Name: ${name}
//     Address: ${address}

//     श्री बड़ेबाबा जी कुण्डलपुर कमेटी आपके द्वारा प्रदत्त दान के लिए अनुमोदना एवं आभार व्यक्त करती है, आप सपरिवार एवं इष्ट मित्रों सहित श्री बड़ेबाबा जी के दर्शनार्थ पधारें ।

//     श्री बड़ेबाबा जी चेनल से जुड़ने के लिए नीचे दिए गए लिंक को सब्सक्राइब एवं अधिक से अधिक शेयर करें -
//     https://www.youtube.com/@ShreeBadeBaba

//     श्री बड़ेबाबा जी कुण्डलपुर में ऑनलाईन के माध्यम से दान देने एवं रूम बुक करने के लिए नीचे दी गई लिंक पर क्लिक करें -
//     https://shreebadebaba.techjainsupport.co.in/

//     अधिक जानकारी हेतु कार्यालय के नबंरो पर संपर्क कर सकते हैं -
//     दान/कबुलियत हेतु - 7771835891, 9589229944, 9589398877
//     आवास/धर्मशाला हेतु - 7771834880`;

//         const encodedMsg = encodeURIComponent(msg);
//         // Image removed temporarily - Puppeteer not generating images
//         // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2&img1=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
//         // const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}&media=image&url=https://kundalpur.techjainsupport.co.in/uploads/images/image2/${id}.png`;
//         const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//         try {
//             const response = await axios.get(apiUrl);
//             console.log('SMS sent successfully:', response.data);
//             return {
//                 status: true,
//                 message: response.data,
//             };
//         } catch (error) {
//             console.error('Error sending SMS:', error.message);
//             return Promise.reject({
//                 status: false,
//                 message: error.message,
//             });
//         }
//     }
// };

// const sendCustomWhatsappSms = async (phoneNumbers, message, media, url) => {

//     if (!Array.isArray(phoneNumbers)) {
//         return Promise.reject({
//             status: false,
//             message: "Please provide an array of phone numbers"
//         });
//     }

//     const invalidPhoneNumbers = phoneNumbers.some(phoneNo => phoneNo.length !== 12);

//     if (invalidPhoneNumbers) {
//         return Promise.reject({
//             status: false,
//             message: "Please add the prefix of 91 or check the mobile number"
//         });
//     }

//     const postdata = {
//         contact: phoneNumbers.map(phoneNo => ({
//             number: phoneNo,
//             message: message,
//             media: media,
//             url: url
//         }))
//     }

//     const apiUrl = 'https://login.shribalajimessage.com/api/whatsapp/send';
//     const apiKey = 'bab3cfc3-4c28-4d14-ba8e-ce24124f1f09';

//     const headers = {
//         'Api-key': apiKey,
//         'Content-Type': 'application/json'
//     };

//     try {
//         const response = await axios.get(apiUrl, postdata, { headers });
//         console.log('SMS sent successfully:', response.data);
//         return {
//             status: true,
//             data: response.data,
//         };
//     } catch (error) {
//         console.error('Error sending SMS:', error.message);
//         return Promise.reject({
//             status: false,
//             message: error.message,
//         });
//     }
// };

// const checkinWhatsappSms = async (phoneNo, booking_id) => {
//     if (phoneNo.length !== 10) {
//         return Promise.reject({
//             status: false,
//             message: "Please check arguments",
//         });
//     }

//     const number = phoneNo;
//     const msg = `इस पावन-पुण्य धरा पर कुण्डलपुर कमेटी आपका हार्दिक स्वागत करती है ! भक्तामर विधान, पूज्य श्री  बड़ेबाबा जी का चरणाभिषेक एवं शांतिधारा प्रातः सात  बजे से प्रारंभ होती है, आप सपरिवार पधारकर पुण्यार्जन करें !`
//     const encodedMsg = encodeURIComponent(msg);

//     // Use localhost URL in development, production URL in production
//     // Check if running on localhost (for local testing)
//     const isLocalhost = require('os').hostname().toLowerCase().includes('localhost') ||
//                        require('os').hostname() === 'DESKTOP' ||
//                        process.env.NODE_ENV === 'development' ||
//                        config.env === 'development';

//     const baseUrl = isLocalhost
//         ? `http://localhost:${config.port || 4545}`
//         : 'https://kundalpur.techjainsupport.co.in';

//     const imageUrl = `${baseUrl}/uploads/checkin/${booking_id}.png`;



//     // Some WhatsApp APIs don't support text + image together
//     // For localhost testing, send text message with download link
//     // For production, send only the image (no text)
//     let apiUrl;
//     if (isLocalhost) {
//         // Local testing - send text message with receipt download link
//         const textMsg = `${msg}\n\n📄 Your receipt is ready! Download: ${imageUrl}`;
//         const encodedTextMsg = encodeURIComponent(textMsg);
//         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}`;
//         console.log('📱 Local testing: Sending text message with download link');
//     } else {
//         // Production - send only image (no text to avoid API conflicts)
//         //apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&media=image&url=${encodeURIComponent(imageUrl)}`;
//         console.log('📱 Production: Sending image only (no text)');
		
// 		const encodedTextMsg = encodeURIComponent(msg); // Encode just the message
// 		apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}&media=image&url=${imageUrl}`;

//     }
//     try {
//         const response = await axios.get(apiUrl);
//         console.log('SMS sent successfully:', response.data);
//         return {
//             status: true,
//             message: response.data,
//         };
//     } catch (error) {
//         console.error('Error sending SMS:', error.message);
//         return Promise.reject({
//             status: false,
//             message: error.message,
//         });
//     }
// };

// const checkoutWhatsappSms = async (phoneNo, booking_id) => {
//     if (phoneNo.length !== 10) {
//         return Promise.reject({
//             status: false,
//             message: "Please check arguments",
//         });
//     }

//     const number = phoneNo;
//     const msg = `दिगम्बर जैन सिद्धक्षेत्र कुण्डलगिरि कुण्डलपुर, दमोह में पधारने के लिए आपका बहुत-बहुत धन्यवाद`

//     // Use localhost URL in development, production URL in production
//     // Check if running on localhost (for local testing)
//     const hostname = require('os').hostname().toLowerCase();
//     const isLocalhost = hostname.includes('laptop') ||
//                        hostname.includes('desktop') ||
//                        hostname.includes('pc') ||
//                        process.env.NODE_ENV === 'development' ||
//                        config.env === 'development' ||
//                        !hostname.includes('kundalpur'); // If not production hostname

//     const baseUrl = isLocalhost
//         ? `http://localhost:${config.port || 4545}`
//         : 'https://kundalpur.techjainsupport.co.in';

//     const imageUrl = `${baseUrl}/uploads/checkout/${booking_id}.png`;

//     // Some WhatsApp APIs don't support text + image together
//     // For localhost testing, send text message with download link
//     // For production, send only the image (no text)
//     let apiUrl;
//     if (isLocalhost) {
//         // Local testing - send text message with receipt download link
//         const textMsg = `${msg}\n\n📄 Your checkout receipt is ready! Download: ${imageUrl}`;
//         const encodedTextMsg = encodeURIComponent(textMsg);
//         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedTextMsg}`;
//         console.log('📱 Local testing: Sending checkout text message with download link');
//     } else {
//         // Production - send only image (no text to avoid API conflicts)
//         apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&media=image&url=${encodeURIComponent(imageUrl)}`;
//         console.log('📱 Production: Sending checkout image only (no text)');
//     }

//     try {
//         const response = await axios.get(apiUrl);
//         console.log('SMS sent successfully:', response.data);
//         return {
//             status: true,
//             message: response.data,
//         };
//     } catch (error) {
//         console.error('Error sending SMS:', error.message);
//         return Promise.reject({
//             status: false,
//             message: error.message,
//         });
//     }
// };

// const bhojnalayWhatsappSms = async (phoneNo, bookingId) => {
//     if (phoneNo.length !== 10) {
//         return Promise.reject({
//             status: false,
//             message: "Please check arguments",
//         });
//     }

//     const number = phoneNo;
//     const msg = `Thank-you For Ordering. Your Receipt No. is ${bookingId}`
//     const encodedMsg = encodeURIComponent(msg);
//     // const apiUrl = `http://api.shribalajimessage.com/whatsapp/api/send?mobile=${number}&msg=${encodedMsg}&apikey=ae72ad65946042caaee0d0d2a997bbd2`;
//     const apiUrl = `https://login.shribalajimessage.com/api/whatsapp/send?key=bab3cfc3-4c28-4d14-ba8e-ce24124f1f09&mob=91${number}&msg=${encodedMsg}`;

//     try {
//         const response = await axios.get(apiUrl);
//         console.log('SMS sent successfully:', response.data);
//         return {
//             status: true,
//             message: response.data,
//         };
//     } catch (error) {
//         console.error('Error sending SMS:', error.message);
//         return Promise.reject({
//             status: false,
//             message: error.message,
//         });
//     }
// }

// module.exports = { sendWhatsappSms, sendOnlineWhatsappSms, sendCustomWhatsappSms, checkinWhatsappSms, checkoutWhatsappSms, bhojnalayWhatsappSms };




