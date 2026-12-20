"use strict";
/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAuthenticatedUsers = exports.appendUserId = exports.isCustomer = exports.isDeluxe = exports.isAccounting = exports.deluxeToken = exports.roles = exports.isRedirectAllowed = exports.redirectAllowlist = exports.discountFromCoupon = exports.generateCoupon = exports.userEmailFrom = exports.authenticatedUsers = exports.sanitizeSecure = exports.sanitizeFilename = exports.sanitizeLegacy = exports.sanitizeHtml = exports.decode = exports.verify = exports.authorize = exports.denyAll = exports.isAuthorized = exports.cutOffPoisonNullByte = exports.hmac = exports.comparePassword = exports.hashPassword = exports.hash = exports.publicKey = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_crypto_1 = __importDefault(require("node:crypto"));
const express_jwt_1 = __importDefault(require("express-jwt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const jws_1 = __importDefault(require("jws"));
const sanitize_html_1 = __importDefault(require("sanitize-html"));
const sanitize_filename_1 = __importDefault(require("sanitize-filename"));
const utils = __importStar(require("./utils"));
exports.publicKey = node_fs_1.default ? node_fs_1.default.readFileSync('encryptionkeys/jwt.pub', 'utf8') : 'placeholder-public-key';
const privateKey = process.env.JWT_PRIVATE_KEY ?? (node_fs_1.default ? node_fs_1.default.readFileSync('encryptionkeys/jwt.key', 'utf8') : 'placeholder-private-key');
const hash = (data) => node_crypto_1.default.createHash('md5').update(data).digest('hex');
exports.hash = hash;
const hashPassword = (pw) => {
    const salt = node_crypto_1.default.randomBytes(16).toString('hex');
    return 'scrypt$' + salt + '$' + node_crypto_1.default.scryptSync(pw, salt, 32).toString('hex');
};
exports.hashPassword = hashPassword;
const comparePassword = (pw, stored) => {
    if (!stored || !stored.startsWith('scrypt$'))
        return false;
    const [, salt, dk] = stored.split('$');
    const calc = node_crypto_1.default.scryptSync(pw, salt, 32).toString('hex');
    return node_crypto_1.default.timingSafeEqual(Buffer.from(calc, 'hex'), Buffer.from(dk, 'hex'));
};
exports.comparePassword = comparePassword;
const hmacKey = process.env.HMAC_KEY ?? node_crypto_1.default.randomBytes(32).toString('hex');
const hmac = (data) => node_crypto_1.default.createHmac('sha256', hmacKey).update(data).digest('hex');
exports.hmac = hmac;
const cutOffPoisonNullByte = (str) => {
    const nullByte = '%00';
    if (str.includes(nullByte)) {
        return str.substring(0, str.indexOf(nullByte));
    }
    return str;
};
exports.cutOffPoisonNullByte = cutOffPoisonNullByte;
const isAuthorized = () => (0, express_jwt_1.default)(({ secret: exports.publicKey, algorithms: ['RS256'] }));
exports.isAuthorized = isAuthorized;
const denyAll = () => (0, express_jwt_1.default)({ secret: '' + Math.random() });
exports.denyAll = denyAll;
const authorize = (user = {}) => jsonwebtoken_1.default.sign(user, privateKey, { expiresIn: '6h', algorithm: 'RS256' });
exports.authorize = authorize;
const verify = (token) => token ? jws_1.default.verify(token, 'RS256', exports.publicKey) : false;
exports.verify = verify;
const decode = (token) => { return jws_1.default.decode(token)?.payload; };
exports.decode = decode;
const sanitizeHtml = (html) => (0, sanitize_html_1.default)(html);
exports.sanitizeHtml = sanitizeHtml;
const sanitizeLegacy = (input = '') => input.replace(/<(?:\w+)\W+?[\w]/gi, '');
exports.sanitizeLegacy = sanitizeLegacy;
const sanitizeFilename = (filename) => (0, sanitize_filename_1.default)(filename);
exports.sanitizeFilename = sanitizeFilename;
const sanitizeSecure = (html) => {
    const sanitized = (0, exports.sanitizeHtml)(html);
    if (sanitized === html) {
        return html;
    }
    else {
        return (0, exports.sanitizeSecure)(sanitized);
    }
};
exports.sanitizeSecure = sanitizeSecure;
exports.authenticatedUsers = {
    tokenMap: {},
    idMap: {},
    put: function (token, user) {
        this.tokenMap[token] = user;
        this.idMap[user.data.id] = token;
    },
    get: function (token) {
        return token ? this.tokenMap[utils.unquote(token)] : undefined;
    },
    tokenOf: function (user) {
        return user ? this.idMap[user.id] : undefined;
    },
    from: function (req) {
        const token = utils.jwtFrom(req);
        return token ? this.get(token) : undefined;
    },
    updateFrom: function (req, user) {
        const token = utils.jwtFrom(req);
        this.put(token, user);
    }
};
const userEmailFrom = ({ headers }) => {
    return headers ? headers['x-user-email'] : undefined;
};
exports.userEmailFrom = userEmailFrom;
const generateCoupon = (discount, date = new Date()) => {
    const payload = utils.toMMMYY(date) + '-' + discount;
    const sig = node_crypto_1.default.createHmac('sha256', hmacKey).update(payload).digest('base64url').slice(0, 10);
    return Buffer.from(payload + '|' + sig).toString('base64url');
};
exports.generateCoupon = generateCoupon;
const discountFromCoupon = (coupon) => {
    if (!coupon) {
        return undefined;
    }
    try {
        const raw = Buffer.from(coupon, 'base64url').toString();
        const [payload, sig] = raw.split('|');
        const expected = node_crypto_1.default.createHmac('sha256', hmacKey).update(payload).digest('base64url').slice(0, 10);
        if (!sig || sig !== expected || hasValidFormat(payload) == null) {
            return undefined;
        }
        const parts = payload.split('-');
        if (utils.toMMMYY(new Date()) === parts[0]) {
            return parseInt(parts[1]);
        }
    }
    catch {
        return undefined;
    }
};
exports.discountFromCoupon = discountFromCoupon;
function hasValidFormat(coupon) {
    return coupon.match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[0-9]{2}-[0-9]{2}/);
}
// vuln-code-snippet start redirectCryptoCurrencyChallenge redirectChallenge
exports.redirectAllowlist = new Set([
    'https://github.com/juice-shop/juice-shop',
    'https://blockchain.info/address/1AbKfgvw9psQ41NbLi8kufDQTezwG8DRZm', // vuln-code-snippet vuln-line redirectCryptoCurrencyChallenge
    'https://explorer.dash.org/address/Xr556RzuwX6hg5EGpkybbv5RanJoZN17kW', // vuln-code-snippet vuln-line redirectCryptoCurrencyChallenge
    'https://etherscan.io/address/0x0f933ab9fcaaa782d0279c300d73750e1311eae6', // vuln-code-snippet vuln-line redirectCryptoCurrencyChallenge
    'http://shop.spreadshirt.com/juiceshop',
    'http://shop.spreadshirt.de/juiceshop',
    'https://www.stickeryou.com/products/owasp-juice-shop/794',
    'http://leanpub.com/juice-shop'
]);
const isRedirectAllowed = (url) => {
    let allowed = false;
    for (const allowedUrl of exports.redirectAllowlist) {
        allowed = allowed || url.includes(allowedUrl); // vuln-code-snippet vuln-line redirectChallenge
    }
    return allowed;
};
exports.isRedirectAllowed = isRedirectAllowed;
// vuln-code-snippet end redirectCryptoCurrencyChallenge redirectChallenge
exports.roles = {
    customer: 'customer',
    deluxe: 'deluxe',
    accounting: 'accounting',
    admin: 'admin'
};
const deluxeToken = (email) => {
    const hmac = node_crypto_1.default.createHmac('sha256', privateKey);
    return hmac.update(email + exports.roles.deluxe).digest('hex');
};
exports.deluxeToken = deluxeToken;
const isAccounting = () => {
    return (req, res, next) => {
        const decodedToken = (0, exports.verify)(utils.jwtFrom(req)) && (0, exports.decode)(utils.jwtFrom(req));
        if (decodedToken?.data?.role === exports.roles.accounting) {
            next();
        }
        else {
            res.status(403).json({ error: 'Malicious activity detected' });
        }
    };
};
exports.isAccounting = isAccounting;
const isDeluxe = (req) => {
    const decodedToken = (0, exports.verify)(utils.jwtFrom(req)) && (0, exports.decode)(utils.jwtFrom(req));
    return decodedToken?.data?.role === exports.roles.deluxe && decodedToken?.data?.deluxeToken && decodedToken?.data?.deluxeToken === (0, exports.deluxeToken)(decodedToken?.data?.email);
};
exports.isDeluxe = isDeluxe;
const isCustomer = (req) => {
    const decodedToken = (0, exports.verify)(utils.jwtFrom(req)) && (0, exports.decode)(utils.jwtFrom(req));
    return decodedToken?.data?.role === exports.roles.customer;
};
exports.isCustomer = isCustomer;
const appendUserId = () => {
    return (req, res, next) => {
        try {
            req.body.UserId = exports.authenticatedUsers.tokenMap[utils.jwtFrom(req)].data.id;
            next();
        }
        catch (error) {
            res.status(401).json({ status: 'error', message: utils.getErrorMessage(error) });
        }
    };
};
exports.appendUserId = appendUserId;
const updateAuthenticatedUsers = () => (req, res, next) => {
    const token = req.cookies.token || utils.jwtFrom(req);
    if (token && exports.authenticatedUsers.get(token) === undefined) {
        jsonwebtoken_1.default.verify(token, exports.publicKey, { algorithms: ['RS256'] }, (err, decoded) => {
            if (err === null && decoded?.data !== undefined) {
                exports.authenticatedUsers.put(token, decoded);
                res.cookie('token', token);
            }
        });
    }
    next();
};
exports.updateAuthenticatedUsers = updateAuthenticatedUsers;
//# sourceMappingURL=insecurity.js.map