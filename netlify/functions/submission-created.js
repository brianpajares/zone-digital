const nodemailer = require('nodemailer');
const CATALOGO = require('./catalogo-embudo.json');

// Embudo: entrega INMEDIATA de la muestra gratis (vista previa oficial de Amazon) + 2 libros afines + compra directa.
// Antes el correo solo decía "te enviaremos el capítulo a la brevedad" y nunca llegaba nada.

const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function pickBooks(book, interest) {
  const B = CATALOGO.BOOKS;
  if (book && B[book]) {
    return { main: B[book], extra: (CATALOGO.RELATED[book] || []).map((i) => B[i]).filter(Boolean), pack: null };
  }
  if (book && CATALOGO.PACKS[book]) {
    const p = CATALOGO.PACKS[book];
    const list = p.ids.map((i) => B[i]).filter(Boolean);
    return { main: list[0], extra: list.slice(1), pack: p };
  }
  const ids = CATALOGO.INTEREST[interest] || CATALOGO.INTEREST['IA Aplicada'];
  const list = ids.map((i) => B[i]).filter(Boolean);
  return { main: list[0], extra: list.slice(1), pack: null };
}

function bookRow(b, cta) {
  return `
        <tr><td style="padding:14px 0;border-top:1px solid #1A1D24;">
          <p style="margin:0 0 6px;font-size:15px;font-weight:700;color:#FFFFFF;line-height:1.35;">${esc(b.t)}</p>
          <a href="${b.u}" style="font-size:14px;color:#D8FF3D;text-decoration:none;font-weight:600;">${cta} →</a>
        </td></tr>`;
}

function buildEmail({ name, isNewsletter, sel }) {
  const es = !sel.main || sel.main.l !== 'en';
  const hola = `Hola, ${esc(name) || 'amig@'}.`;
  if (isNewsletter) {
    return {
      subject: 'Bienvenido a Zone Digital: tu primera lectura gratis',
      overline: 'Newsletter',
      heading: `${hola}<br/>Ya estás dentro.`,
      intro: 'Cada semana te enviaré una idea práctica sobre IA, certificaciones y minería digital. Para empezar hoy, aquí tienes una lectura gratis:',
      main: sel.main, extra: sel.extra, pack: null,
    };
  }
  return {
    subject: sel.pack ? `Tu muestra gratis del ${sel.pack.t} · Zone Digital` : `Tu capítulo gratis está aquí · ${sel.main.s}`,
    overline: 'Capítulo gratuito',
    heading: `${hola}<br/>Tu lectura gratis ya está lista.`,
    intro: sel.pack
      ? `Estos son los libros del <strong style="color:#FFFFFF;">${esc(sel.pack.t)}</strong>. Cada uno tiene una muestra gratis en Amazon (los primeros capítulos): ábrelas, valida el enfoque y empieza por el que más necesitas.`
      : `Pulsa el botón y lee gratis los primeros capítulos de <strong style="color:#FFFFFF;">${esc(sel.main.t)}</strong> en Amazon (botón «Leer muestra» o «Enviar muestra gratis» a tu Kindle). Si te sirve, el libro completo cuesta USD 9.99.`,
    main: sel.main, extra: sel.extra, pack: sel.pack, es,
  };
}

function render(e) {
  const extra = (e.extra || []).map((b) => bookRow(b, 'Leer muestra gratis')).join('');
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#F4F1EA;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EA;padding:40px 0;"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#0B0E14;border-radius:16px;overflow:hidden;">
      <tr><td style="padding:36px 40px 24px;border-bottom:1px solid #1A1D24;">
        <span style="font-size:22px;font-weight:700;color:#FFFFFF;letter-spacing:-0.5px;">Zone Digital</span></td></tr>
      <tr><td style="padding:36px 40px 8px;">
        <p style="margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#D8FF3D;">${e.overline}</p>
        <h1 style="margin:0 0 20px;font-size:26px;font-weight:700;color:#FFFFFF;line-height:1.2;">${e.heading}</h1>
        <p style="margin:0 0 24px;font-size:15px;color:#A0A4B0;line-height:1.6;">${e.intro}</p>
        <a href="${e.main.u}" style="display:inline-block;background:#D8FF3D;color:#0B0E14;font-size:15px;font-weight:700;padding:15px 28px;border-radius:8px;text-decoration:none;">Leer gratis ahora →</a>
        <p style="margin:12px 0 0;font-size:13px;color:#555A6B;">${esc(e.main.t)}</p>
      </td></tr>
      ${extra ? `<tr><td style="padding:24px 40px 8px;">
        <p style="margin:0 0 4px;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#A0A4B0;">${e.pack ? 'También en el pack' : 'Si te interesa este tema'}</p>
        <table width="100%" cellpadding="0" cellspacing="0">${extra}</table></td></tr>` : ''}
      <tr><td style="padding:24px 40px 32px;">
        <p style="margin:0;font-size:15px;color:#A0A4B0;line-height:1.6;">¿Para qué objetivo lo estás leyendo (un examen, un proyecto, un ascenso)? Respóndeme este correo con una línea y te recomiendo por dónde seguir.</p>
        <p style="margin:16px 0 0;font-size:15px;color:#FFFFFF;">Brian Pajares<br/><span style="color:#555A6B;font-size:13px;">Autor · Zone Digital</span></p>
      </td></tr>
      <tr><td style="padding:24px 40px;border-top:1px solid #1A1D24;">
        <p style="margin:0;font-size:13px;color:#555A6B;line-height:1.5;"><a href="https://www.zone-digital.com" style="color:#2547F0;text-decoration:none;">www.zone-digital.com</a> · Biblioteca completa de libros sobre IA, certificaciones y minería digital</p>
      </td></tr>
    </table>
    <p style="margin:20px 0 0;font-size:12px;color:#999;">Recibiste este correo porque lo pediste en zone-digital.com. Si no quieres más correos, respóndelo con «baja».</p>
  </td></tr></table>
</body></html>`;
}

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const payload = body.payload || {};
    const { name, email, data, form_name } = payload;
    const formName = form_name || '';
    const book = (data && data.book) || '';
    const interest = (data && data.interest) || '';
    const isNewsletter = formName === 'newsletter';
    if (!email) return { statusCode: 200, body: 'No email' };
    if (!process.env.ZOHO_EMAIL || !process.env.ZOHO_PASSWORD) {
      console.error('Missing ZOHO_EMAIL or ZOHO_PASSWORD env vars');
      return { statusCode: 200, body: 'Missing credentials' };
    }
    const sel = pickBooks(book, interest);
    const e = buildEmail({ name, isNewsletter, sel });
    const transporter = nodemailer.createTransport({
      host: 'smtppro.zoho.com', port: 465, secure: true,
      auth: { user: process.env.ZOHO_EMAIL, pass: process.env.ZOHO_PASSWORD },
    });
    const info = await transporter.sendMail({
      from: '"Brian Pajares · Zone Digital" <info@zone-digital.com>',
      replyTo: 'info@zone-digital.com',
      to: email,
      bcc: 'brian.d.pajares@gmail.com',
      subject: e.subject,
      html: render(e),
    });
    console.log('Email sent:', info.messageId, formName, book || interest);
    return { statusCode: 200, body: 'OK' };
  } catch (err) {
    console.error('Error in submission-created:', err);
    return { statusCode: 200, body: 'Error: ' + err.message };
  }
};

// para pruebas locales
exports._test = { pickBooks, buildEmail, render };
