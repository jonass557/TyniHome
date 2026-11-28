import { StoreSettings } from '../models/StoreSettings.js';
import { AuditLog } from '../models/AuditLog.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { Customer } from '../models/Customer.js';
import { PaymentRecord } from '../models/PaymentRecord.js';

export async function getStoreSettings(req, res, next) {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({
        storeName: 'TinyHome Luxury Living',
        storeTagline: 'Architect-Designed Sustainable Modular Homes & Luxury Retreats',
        defaultDepositPercentage: 65,
        allowPartialPayment: true,
        requireFullPaymentOnly: false,
        standardDeliveryFee: 250,
        adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@tinyhome.co.uk',
        contactEmail: 'hello@tinyhome.co.uk',
        phoneNumber: '+44 20 7946 0912',
        whatsappNumber: '+447946091200',
        storeAddress: 'United States Architecture Studio, 350 Fifth Avenue, New York, NY 10118, United States',
      });
    }

    return res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

export async function updateFinancialSettings(req, res, next) {
  try {
    const {
      option1Percentage,
      option2Percentage,
      fullPaymentPercentage,
      defaultDepositPercentage,
      allowPartialPayment,
      requireFullPaymentOnly,
      standardDeliveryFee,
      adminNotificationEmail,
      sendCustomerOrderAcknowledgement,
    } = req.body;

    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = new StoreSettings();
    }

    if (option1Percentage !== undefined) {
      const pct1 = parseFloat(option1Percentage);
      if (isNaN(pct1) || pct1 < 1 || pct1 > 100) {
        return res.status(400).json({
          success: false,
          message: 'Option 1 percentage must be between 1% and 100%',
        });
      }
      settings.option1Percentage = pct1;
    }

    if (option2Percentage !== undefined) {
      const pct2 = parseFloat(option2Percentage);
      if (isNaN(pct2) || pct2 < 1 || pct2 > 100) {
        return res.status(400).json({
          success: false,
          message: 'Option 2 percentage must be between 1% and 100%',
        });
      }
      settings.option2Percentage = pct2;
    }

    if (fullPaymentPercentage !== undefined) {
      const pct4 = parseFloat(fullPaymentPercentage);
      if (isNaN(pct4) || pct4 < 1 || pct4 > 100) {
        return res.status(400).json({
          success: false,
          message: 'Option 4 percentage must be between 1% and 100%',
        });
      }
      settings.fullPaymentPercentage = pct4;
    }

    if (defaultDepositPercentage !== undefined) {
      const pct = parseFloat(defaultDepositPercentage);
      if (isNaN(pct) || pct < 1 || pct > 100) {
        return res.status(400).json({ success: false, message: 'Deposit percentage must be between 1% and 100%' });
      }
      settings.defaultDepositPercentage = pct;
    }

    if (allowPartialPayment !== undefined) {
      settings.allowPartialPayment = Boolean(allowPartialPayment);
    }

    if (requireFullPaymentOnly !== undefined) {
      settings.requireFullPaymentOnly = Boolean(requireFullPaymentOnly);
      if (settings.requireFullPaymentOnly) {
        settings.allowPartialPayment = false;
      }
    }

    if (standardDeliveryFee !== undefined) {
      const fee = parseFloat(standardDeliveryFee);
      if (isNaN(fee) || fee < 0) {
        return res.status(400).json({ success: false, message: 'Delivery fee must be a non-negative number in USD ($)' });
      }
      settings.standardDeliveryFee = fee;
    }

    if (adminNotificationEmail) {
      settings.adminNotificationEmail = adminNotificationEmail.trim();
    }

    if (sendCustomerOrderAcknowledgement !== undefined) {
      settings.sendCustomerOrderAcknowledgement = Boolean(sendCustomerOrderAcknowledgement);
    }

    await settings.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'UPDATE_FINANCIAL_SETTINGS',
        targetType: 'Settings',
        targetId: settings._id.toString(),
        details: `Updated deposit percentage to ${settings.defaultDepositPercentage}%, delivery fee to $${settings.standardDeliveryFee}`,
      });
    }

    return res.json({
      success: true,
      message: 'Financial settings successfully saved to MongoDB',
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateGeneralSettings(req, res, next) {
  try {
    const {
      storeName,
      storeTagline,
      storeLogo,
      storeFavicon,
      brandPrimaryColor,
      contactEmail,
      phoneNumber,
      whatsappNumber,
      storeAddress,
      socialLinks,
      aboutUs,
      termsAndConditions,
      privacyPolicy,
    } = req.body;

    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = new StoreSettings();
    }

    if (storeName) settings.storeName = storeName.trim();
    if (storeTagline !== undefined) settings.storeTagline = storeTagline.trim();
    if (storeLogo !== undefined) settings.storeLogo = storeLogo.trim();
    if (storeFavicon !== undefined) settings.storeFavicon = storeFavicon.trim();
    if (brandPrimaryColor) settings.brandPrimaryColor = brandPrimaryColor.trim();
    if (contactEmail) settings.contactEmail = contactEmail.trim();
    if (phoneNumber !== undefined) settings.phoneNumber = phoneNumber.trim();
    if (whatsappNumber !== undefined) settings.whatsappNumber = whatsappNumber.trim();
    if (storeAddress) settings.storeAddress = storeAddress.trim();
    if (socialLinks) settings.socialLinks = { ...settings.socialLinks, ...socialLinks };
    if (aboutUs !== undefined) settings.aboutUs = aboutUs;
    if (termsAndConditions !== undefined) settings.termsAndConditions = termsAndConditions;
    if (privacyPolicy !== undefined) settings.privacyPolicy = privacyPolicy;

    await settings.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'UPDATE_GENERAL_SETTINGS',
        targetType: 'Settings',
        targetId: settings._id.toString(),
        details: `Updated general store branding & information for ${settings.storeName}`,
      });
    }

    return res.json({
      success: true,
      message: 'General store settings updated successfully',
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}

export async function clearSeedData(req, res, next) {
  try {
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      Customer.deleteMany({}),
      PaymentRecord.deleteMany({}),
    ]);

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'CLEAR_SEED_DATA',
        targetType: 'System',
        targetId: 'all_demo_collections',
        details: 'Administrator cleared all demo/seed products, categories, testimonials, orders, and customers',
      });
    }

    return res.json({
      success: true,
      message: 'All seed/demo data (products, categories, testimonials, orders) has been deleted.',
    });
  } catch (error) {
    next(error);
  }
}
