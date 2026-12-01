const companyModel = require('../models/companyModel');

function isValidEmail(email) {
  return /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(email);
}

function isValidSingaporePhone(phone) {
  return /^(?:\+?65[\s-]?)?[689]\d{3}[\s-]?\d{4}$/.test(String(phone || '').trim());
}

function getPageData(currentPage, submitted = false, errors = [], formData = {}, formStep = 1, fieldErrors = {}) {
  return {
    company: companyModel.getCompanyProfile(),
    companyValues: companyModel.getValues(),
    services: companyModel.getServices(),
    approach: companyModel.getApproach(),
    sectors: companyModel.getSectors(),
    reasons: companyModel.getReasons(),
    currentPage,
    submitted,
    errors,
    formData,
    formStep,
    fieldErrors
  };
}

function getHomePage(req, res) {
  res.render('index', getPageData('home'));
}

function getAboutPage(req, res) {
  res.render('about', getPageData('about'));
}

function getServicesPage(req, res) {
  res.render('services', getPageData('services'));
}

function getApproachPage(req, res) {
  res.render('approach', getPageData('approach'));
}

function getContactPage(req, res) {
  res.render('contact', getPageData('contact', req.query.submitted === 'true'));
}

function submitInquiry(req, res) {
  const body = req.body || {};
  const formData = {
    name: String(body.name || '').trim(),
    email: String(body.email || '').trim(),
    subject: String(body.subject || '').trim(),
    message: String(body.message || '').trim()
  };
  const errors = [];
  const fieldErrors = {};

  if (formData.name.length < 2) fieldErrors.name = 'Enter your name (at least 2 characters).';
  else if (formData.name.length > 100) fieldErrors.name = 'Name must be 100 characters or fewer.';
  if (fieldErrors.name) errors.push(fieldErrors.name);
  if (!isValidEmail(formData.email)) {
    fieldErrors.email = 'Enter a valid email address, such as name@example.com.';
  } else if (formData.email.length > 254) {
    fieldErrors.email = 'Email addresses must be 254 characters or fewer.';
  }
  if (fieldErrors.email) errors.push(fieldErrors.email);
  if (formData.subject.length < 3) fieldErrors.subject = 'Enter a subject (at least 3 characters).';
  else if (formData.subject.length > 150) fieldErrors.subject = 'Subject must be 150 characters or fewer.';
  if (fieldErrors.subject) errors.push(fieldErrors.subject);
  if (formData.message.length < 10) fieldErrors.message = 'Enter a message (at least 10 characters).';
  else if (formData.message.length > 2000) fieldErrors.message = 'Message must be 2000 characters or fewer.';
  if (fieldErrors.message) errors.push(fieldErrors.message);

  if (errors.length) {
    return res.status(400).render('contact', getPageData('contact', false, errors, formData, 1, fieldErrors));
  }

  return res.redirect('/contact?submitted=true');
}

function getConsultationPage(req, res) {
  res.render('consultation', getPageData('consultation', req.query.submitted === 'true'));
}

function redirectConsultationSubmitted(req, res) {
  res.redirect(302, '/consultation');
}

function submitConsultation(req, res) {
  const body = req.body || {};
  const submittedPhone = String(body.phone || '').trim();
  const allowedPremises = [
    'Commercial Office',
    'MCST / Property Management',
    'Industrial / Warehouse',
    'School / Institution',
    'Hospitality / Retail',
    'Other / Multi-Site Facility'
  ];
  const allowedTeamSizes = ['1–20', '21–50', '51–150', '150+'];
  const allowedTimeframes = ['Within 2 weeks', '1–2 months', '3+ months / Annual planning'];
  const allowedServices = companyModel.getServices().map((service) => service.title);
  const requestedServices = Array.isArray(body.services)
    ? body.services
    : body.services ? [body.services] : [];
  const formData = {
    premise: String(body.premise || '').trim(),
    teamSize: String(body.teamSize || '').trim(),
    site: String(body.site || '').trim(),
    services: [...new Set(requestedServices.map((service) => String(service).trim()).filter((service) => allowedServices.includes(service)))],
    walkthrough: body.walkthrough === 'yes',
    timeframe: String(body.timeframe || '').trim(),
    fullName: String(body.fullName || '').trim(),
    companyName: String(body.companyName || '').trim(),
    email: String(body.email || '').trim(),
    phone: submittedPhone,
    notes: String(body.notes || '').trim()
  };
  const errors = [];
  const fieldErrors = {};

  if (!allowedPremises.includes(formData.premise)) {
    fieldErrors.premise = 'Select the premise or sector type that best matches your site.';
  }
  if (!allowedTeamSizes.includes(formData.teamSize)) {
    fieldErrors.teamSize = 'Select an estimated number of staff or fire wardens.';
  }
  if (!formData.services.length) {
    fieldErrors.services = 'Select at least one solution required.';
  }
  if (!allowedTimeframes.includes(formData.timeframe)) {
    fieldErrors.timeframe = 'Select a target timeframe.';
  }
  if (formData.fullName.length < 2 || formData.fullName.length > 100) {
    fieldErrors.fullName = 'Enter your full name (2–100 characters).';
  }
  if (formData.companyName.length < 2 || formData.companyName.length > 150) {
    fieldErrors.companyName = 'Enter your company or MCST name (2–150 characters).';
  }
  if (!isValidEmail(formData.email)) {
    fieldErrors.email = 'Enter a valid work email address, such as name@example.com.';
  } else if (formData.email.length > 254) {
    fieldErrors.email = 'Email addresses must be 254 characters or fewer.';
  }
  if (!isValidSingaporePhone(submittedPhone)) {
    fieldErrors.phone = 'Enter an 8-digit Singapore number starting with 6, 8, or 9 (you may include +65).';
  }
  errors.push(...Object.values(fieldErrors));

  if (errors.length) {
    const formStep = !allowedPremises.includes(formData.premise) || !allowedTeamSizes.includes(formData.teamSize)
      ? 1
      : !formData.services.length ? 2 : 3;
    return res.status(400).render('consultation', getPageData('consultation', false, errors, formData, formStep, fieldErrors));
  }

  const submittedDate = new Date();
  const submittedAt = new Intl.DateTimeFormat('en-SG', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Singapore'
  }).format(submittedDate);
  const submittedYear = new Intl.DateTimeFormat('en-SG', {
    year: 'numeric',
    timeZone: 'Asia/Singapore'
  }).format(submittedDate);
  const submission = {
    refId: `NXF-${submittedYear}-${Math.floor(1000 + Math.random() * 9000)}`,
    submittedAt: `${submittedAt} SGT`,
    premiseType: formData.premise,
    groupSize: formData.teamSize,
    siteLocation: formData.site,
    services: formData.services,
    walkthroughRequested: formData.walkthrough,
    timeframe: formData.timeframe,
    fullName: formData.fullName,
    companyName: formData.companyName,
    email: formData.email,
    phone: formData.phone,
    notes: formData.notes
  };
  return res.status(200).render('consultation-submitted', {
    title: 'Consultation Request Received | Nexus Fire',
    activePage: 'consultation',
    currentPage: 'consultation',
    company: companyModel.getCompanyProfile(),
    services: companyModel.getServices(),
    submission
  });
}

module.exports = {
  getHomePage,
  getAboutPage,
  getServicesPage,
  getApproachPage,
  getContactPage,
  getConsultationPage,
  redirectConsultationSubmitted,
  submitInquiry,
  submitConsultation
};
