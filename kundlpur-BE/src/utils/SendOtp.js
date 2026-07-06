const sendOtp = async (mobile, otp) => {
    const http = require("https");

    // Use MSG91 SendOTP API with default template
    const authkey = "293235Ak5u9izJS564319a6aP1";
    const path = `/api/v5/otp?authkey=${authkey}&mobile=91${mobile}&otp=${otp}&sender=KNDLPR&otp_length=6&otp_expiry=10`;
    
    const options = {
      "method": "GET",
      "hostname": "control.msg91.com",
      "port": null,
      "path": path,
      "headers": {}
    };

    console.log("Sending OTP to:", mobile, "OTP:", otp);
    console.log("Request path:", path);

    return new Promise((resolve, reject) => {
      const req = http.request(options, function (res) {
        const chunks = [];
      
        res.on("data", function (chunk) {
          chunks.push(chunk);
        });
      
        res.on("end", function () {
          const body = Buffer.concat(chunks);
          console.log("OTP API Response:", body.toString());
          try {
            const response = JSON.parse(body.toString());
            resolve(response);
          } catch (e) {
            resolve({ message: body.toString() });
          }
        });
      });

      req.on("error", function (error) {
        console.error("OTP Send Error:", error);
        reject(error);
      });

      req.end();
    });
};

module.exports = sendOtp;
