import CryptoJS from "crypto-js";

const ENCRYPTION_KEY = "12345678901234567890123456789012"; // ✅ EXACTLY 32 chars

export function encryptData(data) {
    const iv = CryptoJS.lib.WordArray.random(16); // 16 bytes = 128 bits
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), CryptoJS.enc.Utf8.parse(ENCRYPTION_KEY), {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    return {
        iv: iv.toString(CryptoJS.enc.Hex),
        content: encrypted.toString()
    };
}
