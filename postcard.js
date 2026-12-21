const encoder = new TextEncoder();
const encode = text => encoder.encode(text);

// Embed the rendered card so that every supported script can print correctly.
export function makePdf(jpeg, width, height) {
  const pageWidth = 420;
  const pageHeight = Number((pageWidth * height / width).toFixed(2));
  const drawing = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Card Do Q`;
  const objects = [
    [encode('<< /Type /Catalog /Pages 2 0 R >>')],
    [encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')],
    [encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Card 5 0 R >> >> /Contents 4 0 R >>`)],
    [encode(`<< /Length ${drawing.length} >>\nstream\n${drawing}\nendstream`)],
    [encode(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`), jpeg, encode('\nendstream')]
  ];
  const chunks = [encode('%PDF-1.4\n')];
  let position = chunks[0].byteLength;
  const offsets = [];
  objects.forEach((parts, index) => {
    offsets.push(position);
    const object = [encode(`${index + 1} 0 obj\n`), ...parts, encode('\nendobj\n')];
    chunks.push(...object);
    position += object.reduce((length, part) => length + part.byteLength, 0);
  });
  const xref = offsets.map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('');
  chunks.push(encode(`xref\n0 6\n0000000000 65535 f \n${xref}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${position}\n%%EOF\n`));
  return new Blob(chunks, { type: 'application/pdf' });
}

function wrapText(context, value, maxWidth) {
  const lines = [];
  const segments = new Intl.Segmenter(undefined, { granularity: 'word' }).segment(value);
  let line = '';
  for (const { segment } of segments) {
    if (context.measureText(line + segment).width <= maxWidth) {
      line += segment;
      continue;
    }
    if (line.trim()) lines.push(line.trimEnd());
    line = '';
    for (const character of segment.trimStart()) {
      if (context.measureText(line + character).width > maxWidth) {
        lines.push(line);
        line = '';
      }
      line += character;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

export async function downloadCard({ child, alternate, title, summary, direction, credit }) {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  const context = canvas.getContext('2d');
  const summaryFont = '32px "Eurostile Local", system-ui, sans-serif';
  context.font = summaryFont;
  const lines = summary.split("\n").flatMap(line => line ? wrapText(context, line, 856) : [""]);
  const titleFont = child ? '700 64px "Eurostile Local", system-ui, sans-serif' : '64px Georgia, serif';
  context.font = titleFont;
  const titleLines = wrapText(context, title, 856);
  const summaryY = 172 + titleLines.length * 74;
  canvas.height = Math.max(620, summaryY + lines.length * 43 + 120);
  context.fillStyle = child ? '#fff2db' : '#f2ebde';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.save();
  if (alternate) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.strokeStyle = '#ad573c';
  context.globalAlpha = child ? .48 : .32;
  context.lineWidth = 2;
  for (let index = 0; index < 12; index++) {
    const gap = index * 12;
    context.beginPath();
    context.moveTo(1000 + gap, -30);
    context.lineTo(620 + gap, 80);
    context.lineTo(865 + gap, 153);
    context.lineTo(540 + gap, 260);
    context.lineTo(1050 + gap, 412);
    context.stroke();
  }
  context.restore();
  context.fillStyle = '#28231d';
  context.direction = direction;
  const textStart = direction === 'rtl' ? 928 : 72;
  context.textAlign = 'start';
  context.font = '700 28px "Eurostile Local", system-ui, sans-serif';
  context.fillText('AspasIA', textStart, 98);
  context.font = titleFont;
  titleLines.forEach((line, index) => context.fillText(line, textStart, 174 + index * 74));
  context.fillStyle = '#bcae9c';
  context.fillRect(72, summaryY, 856, 2);
  context.fillStyle = '#28231d';
  context.font = summaryFont;
  lines.forEach((line, index) => context.fillText(line, textStart, summaryY + 53 + index * 43));
  context.font = '25px "Eurostile Local", system-ui, sans-serif';
  context.fillText(credit, textStart, canvas.height - 54, 856);
  const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .94));
  if (!jpeg) throw new Error('Card rendering failed');
  const file = makePdf(await jpeg.arrayBuffer(), canvas.width, canvas.height);
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = 'AspasIA-cartolina.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
