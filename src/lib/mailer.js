import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendParentConfirmation(enrollment) {
  const batchLabel = enrollment.batch === 'weekday' ? 'Weekday Batch (Mon–Fri, 1 hr/day)' : 'Weekend Batch (Sat–Sun, 2 hrs/day)';

  await transporter.sendMail({
    from: `"SmartCamp" <${process.env.GMAIL_USER}>`,
    to: enrollment.email,
    subject: `Welcome to SmartCamp, ${enrollment.childName}! 🎉`,
    html: `
      <div style="font-family:'Nunito',Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eee">
        <div style="background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);padding:40px 32px;text-align:center;color:#fff">
          <h1 style="margin:0 0 8px;font-size:28px">🏕️ SmartCamp</h1>
          <p style="margin:0;opacity:.8;font-size:14px">Summer Camp 2026</p>
        </div>
        <div style="padding:32px">
          <h2 style="color:#302b63;margin:0 0 16px">You're In! 🎊</h2>
          <p style="color:#555;line-height:1.7;margin:0 0 24px">
            Hi <strong>${enrollment.parentName}</strong>,<br><br>
            We're thrilled to confirm <strong>${enrollment.childName}</strong>'s enrolment in SmartCamp Summer 2026!
            Get ready for 20 sessions of stories, science, art, games &amp; life skills.
          </p>
          <div style="background:#f8f7ff;border-radius:12px;padding:20px;margin-bottom:24px">
            <h3 style="color:#302b63;margin:0 0 12px;font-size:16px">Enrolment Summary</h3>
            <table style="width:100%;border-collapse:collapse;font-size:14px;color:#555">
              <tr><td style="padding:6px 0;font-weight:600">Child's Name</td><td style="padding:6px 0">${enrollment.childName}</td></tr>
              <tr><td style="padding:6px 0;font-weight:600">Age</td><td style="padding:6px 0">${enrollment.childAge} years</td></tr>
              <tr><td style="padding:6px 0;font-weight:600">Batch</td><td style="padding:6px 0">${batchLabel}</td></tr>
              <tr><td style="padding:6px 0;font-weight:600">Parent</td><td style="padding:6px 0">${enrollment.parentName}</td></tr>
              <tr><td style="padding:6px 0;font-weight:600">Email</td><td style="padding:6px 0">${enrollment.email}</td></tr>
              <tr><td style="padding:6px 0;font-weight:600">Phone</td><td style="padding:6px 0">${enrollment.phone}</td></tr>
            </table>
          </div>
          <p style="color:#555;line-height:1.7;margin:0 0 24px">
            We'll be in touch soon with details on the schedule, materials list, and how to prepare.
            If you have any questions, just reply to this email!
          </p>
          <div style="text-align:center">
            <p style="color:#999;font-size:13px;margin:0">SmartCamp — Where Curiosity Meets Creativity ✨</p>
          </div>
        </div>
      </div>
    `,
  });
}

export async function sendAdminNotification(enrollment) {
  const batchLabel = enrollment.batch === 'weekday' ? 'Weekday' : 'Weekend';

  await transporter.sendMail({
    from: `"SmartCamp" <${process.env.GMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Enrolment: ${enrollment.childName} (${batchLabel})`,
    html: `
      <div style="font-family:'Nunito',Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#302b63;margin:0 0 16px">📋 New Enrolment Received</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#333">
          <tr style="border-bottom:1px solid #eee"><td style="padding:10px 0;font-weight:600;width:140px">Child's Name</td><td style="padding:10px 0">${enrollment.childName}</td></tr>
          <tr style="border-bottom:1px solid #eee"><td style="padding:10px 0;font-weight:600">Age</td><td style="padding:10px 0">${enrollment.childAge} years</td></tr>
          <tr style="border-bottom:1px solid #eee"><td style="padding:10px 0;font-weight:600">Parent's Name</td><td style="padding:10px 0">${enrollment.parentName}</td></tr>
          <tr style="border-bottom:1px solid #eee"><td style="padding:10px 0;font-weight:600">Email</td><td style="padding:10px 0"><a href="mailto:${enrollment.email}">${enrollment.email}</a></td></tr>
          <tr style="border-bottom:1px solid #eee"><td style="padding:10px 0;font-weight:600">Phone</td><td style="padding:10px 0">${enrollment.phone}</td></tr>
          <tr style="border-bottom:1px solid #eee"><td style="padding:10px 0;font-weight:600">Batch</td><td style="padding:10px 0">${batchLabel}</td></tr>
          <tr><td style="padding:10px 0;font-weight:600">Enrolled At</td><td style="padding:10px 0">${new Date(enrollment.date).toLocaleString('en-IN')}</td></tr>
        </table>
      </div>
    `,
  });
}
