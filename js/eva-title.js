let settings = {};

function config(settings) {

  // Read input fields:
  document.querySelectorAll('input,select,textarea').
  forEach(el=> {
    settings[el.id] = el.value || el.textContent;
  });

  // 4:3 @ 900x675
  settings.canvasWidth = 900;
  settings.canvasHeight = 675;
  settings.leftMargin = settings.canvasWidth * 1/15;
  settings.rightBoundary = settings.canvasWidth - settings.leftMargin;

  settings.smHeadSize = settings.canvasHeight * 0.188;
  settings.lgHeadSize = settings.canvasHeight * 0.308;
  settings.epSize = settings.canvasHeight * 0.095;
  settings.titleSize = settings.canvasHeight * 0.095;
  settings.maxWidth = settings.rightBoundary - settings.leftMargin;

  return settings;
}

function draw(can, config) {
  let ctx = can.getContext('2d');

  let topText = config.topText.toUpperCase(),
      midText = config.midText.toUpperCase(),
      botText = config.botText.toUpperCase(),
      epText = config.epText.toUpperCase(),
      titleText = config.titleText,
      titleAlign = config.titleAlign,
      leftMargin = config.leftMargin,
      rightBoundary = config.rightBoundary,
      smHeadSize = config.smHeadSize,
      lgHeadSize = config.lgHeadSize,
      epSize = config.epSize,
      titleSize = config.titleSize,
      // these all squash/condense the text horizontally
      topSquash = 0.62,
      midSquash = 0.62,
      botSquash = 1,  // fit to maxWidth
      epSquash = 0.76,
      titleSquash = 0.74;

  let addText = addFittedText.bind(null, ctx, config);

  // black background
  // standard @ 900*675
  can.width = config.canvasWidth;
  can.height = config.canvasHeight;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, can.width, can.height);

  // Drawing white text with white stroke and neon shadow
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  ctx.textBaseline = "top";
  ctx.shadowColor="orange";
  ctx.shadowBlur=6;

  // Check if second line is empty for special formatting
  if (!midText || midText.trim() === '') {
    // Special formatting when second line is empty
    // Redistribute spacing evenly among 4 components
    // First line at top
    ctx.font = `900 ${smHeadSize}px "Times New Roman",serif`;
    addText(topText, can.height * 0.06667, topSquash);
    // Third line at evenly spaced position
    ctx.font = `900 ${lgHeadSize}px "Times New Roman",serif`;
    addText(botText, can.height * 0.22, botSquash);
    // Episode at evenly spaced position
    ctx.font = `700 ${epSize}px sans-serif`;
    addText(epText, can.height * 0.54567, epSquash);
    // Title at evenly spaced position
    ctx.font = `600 ${titleSize}px "Times New Roman",serif`;
    addText(titleText, can.height * 0.78519, titleSquash, titleAlign);
  } else {
    // Standard formatting
    // Top two lines
    ctx.font = `900 ${smHeadSize}px "Times New Roman",serif`;
    addText(topText, can.height * 0.06667, topSquash);
    addText(midText, can.height * 0.21926, midSquash);
    // Bigger third line
    ctx.font = `900 ${lgHeadSize}px "Times New Roman",serif`;
    addText(botText, can.height * 0.35852, botSquash);
    // Change font for EPISODE: label
    ctx.font = `700 ${epSize}px sans-serif`;
    addText(epText,  can.height * 0.62963, epSquash);
    // Change font for Title
    ctx.font = `600 ${titleSize}px "Times New Roman",serif`;
    addText(titleText, can.height * 0.78519, titleSquash, titleAlign);
  }
  StackBlur.canvasRGBA(can, 0, 0, can.width, can.height, 1);
}

function addFittedText(ctx, config, text, y, squash, align='left') {
  let x;

  if (align == "right") {
    ctx.textAlign = "right";
    x = config.rightBoundary;
  }
  else if (align == "left") {
    ctx.textAlign = "left";
    x = config.leftMargin
  }
  else if (align == "center") {
    ctx.textAlign = "center";
    x = (config.rightBoundary+config.leftMargin) / 2;
  }
  else {x = align}

  let toDraw = text.split('\n');
  if (toDraw.length > 1) {
    ctx.textBaseline = "middle";
  }
  for (let n in toDraw) {
    let mWidth = ctx.measureText('M').width;
    // Use maximum available space (if set)
    // or squashed width by ratio
    let widthCalc = ctx.measureText(toDraw[n]).width;
    if (widthCalc * squash >= config.maxWidth) {
      widthCalc = config.maxWidth;
    } else {
      widthCalc = widthCalc * squash;
    }
    // we're not stroking text for now, weird artifacts.
    // ctx.strokeText(toDraw[n], x, y+(n*mWidth), widthCalc);
    ctx.fillText(toDraw[n], x, y+(n*mWidth), widthCalc);
  }

  // reset to "reasonable" defaults
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
}

function generate_card() {
  let can = document.getElementById('eva-title');
  draw(can, config(settings));
}

function download_card(el) {
  generate_card();
  let can = document.getElementById('eva-title');
  el.href = can.toDataURL("image/png");
}

generate_card();
setTimeout(function() {
  return generate_card();
}, 100);

function draw_title_only(can, text, fontSize, alignX, alignY, drawBox) {
  let ctx = can.getContext('2d');
  
  can.width = 900;
  can.height = 675;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, can.width, can.height);
  
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  ctx.shadowColor = "orange";
  ctx.shadowBlur = 6;
  
  let maxWidth = 800;
  let paragraphs = text.split('\n');
  let finalLines = [];
  
  // Word wrapping logic
  for (let p = 0; p < paragraphs.length; p++) {
    let words = paragraphs[p].split(' ');
    if (words.length === 0 || words[0] === "") {
        finalLines.push("");
        continue;
    }
    let currentLine = words[0];
    
    for (let i = 1; i < words.length; i++) {
      let word = words[i];
      let width = ctx.measureText(currentLine + " " + word).width;
      if (width < maxWidth) {
        currentLine += " " + word;
      } else {
        finalLines.push(currentLine);
        currentLine = word;
      }
    }
    finalLines.push(currentLine);
  }
  
  ctx.font = `900 ${fontSize}px "Times New Roman",serif`;
  ctx.textAlign = alignX;
  ctx.textBaseline = "middle";
  
  let margin = can.width * (1/15);
  let startX = can.width / 2;
  if (alignX === 'left') {
    startX = margin;
  } else if (alignX === 'right') {
    startX = can.width - margin;
  }
  
  let lineHeight = fontSize * 1.2;
  let yMargin = margin;
  let startY;
  
  if (alignY === 'top') {
    startY = yMargin + (lineHeight / 2);
  } else if (alignY === 'bottom') {
    startY = can.height - yMargin - (lineHeight / 2) - ((finalLines.length - 1) * lineHeight);
  } else { // center
    startY = can.height / 2 - ((finalLines.length - 1) * lineHeight) / 2;
  }
  
  let maxTextWidth = 0;
  for (let n = 0; n < finalLines.length; n++) {
    let w = ctx.measureText(finalLines[n]).width;
    if (w > maxTextWidth) maxTextWidth = w;
    ctx.fillText(finalLines[n], startX, startY + (n * lineHeight), maxWidth);
  }
  if (maxTextWidth > maxWidth) maxTextWidth = maxWidth;
  
  if (drawBox) {
    ctx.lineWidth = Math.max(2, fontSize * 0.05);
    
    let padX = fontSize * 0.5;
    let padY = fontSize * 0.4;
    
    let boxWidth = maxTextWidth + (padX * 2);
    let boxHeight = (finalLines.length * lineHeight) + (padY * 2) - (fontSize * 0.2); // Adjust bottom padding slightly
    
    let boxX = startX;
    if (alignX === 'left') boxX = startX - padX;
    else if (alignX === 'right') boxX = startX - maxTextWidth - padX;
    else if (alignX === 'center') boxX = startX - (maxTextWidth / 2) - padX;
    
    let boxY = startY - (lineHeight / 2) - padY + (fontSize * 0.1); // Adjust top padding slightly
    
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
  }
  
  if (typeof StackBlur !== 'undefined') {
    StackBlur.canvasRGBA(can, 0, 0, can.width, can.height, 1);
  }
}

function generate_title_only() {
  let can = document.getElementById('eva-title-only');
  if (!can) return;
  let textEl = document.getElementById('titleOnlyText');
  let fontSizeEl = document.getElementById('titleOnlyFontSize');
  let alignXEl = document.getElementById('titleOnlyAlignX');
  let alignYEl = document.getElementById('titleOnlyAlignY');
  let drawBoxEl = document.getElementById('titleOnlyDrawBox');
  
  let text = textEl ? textEl.value : "終劇";
  let fontSize = fontSizeEl ? parseInt(fontSizeEl.value) || 200 : 200;
  let alignX = alignXEl ? alignXEl.value : "center";
  let alignY = alignYEl ? alignYEl.value : "center";
  let drawBox = drawBoxEl ? drawBoxEl.checked : false;
  
  draw_title_only(can, text, fontSize, alignX, alignY, drawBox);
}

function download_title_only(el) {
  generate_title_only();
  let can = document.getElementById('eva-title-only');
  if (can) {
    el.href = can.toDataURL("image/png");
  }
}

generate_title_only();
setTimeout(function() {
  return generate_title_only();
}, 100);

function draw_table(can, csvText, fontSize) {
  let ctx = can.getContext('2d');
  
  let rows = csvText.trim().split('\n').map(r => r.split(',').map(c => c.trim()));
  if (rows.length === 0 || rows[0].length === 0) return;
  
  let numCols = 0;
  rows.forEach(r => { if (r.length > numCols) numCols = r.length; });
  
  // We need to set font to measure text properly
  ctx.font = `900 ${fontSize}px "Times New Roman",serif`;
  
  let colWidths = new Array(numCols).fill(0);
  rows.forEach(row => {
    row.forEach((cell, cIndex) => {
      let w = ctx.measureText(cell).width;
      if (w > colWidths[cIndex]) colWidths[cIndex] = w;
    });
  });
  
  let padX = fontSize * 0.8;
  let padY = fontSize * 0.6;
  let margin = fontSize * 1.5;
  
  let totalWidth = (margin * 2) + colWidths.reduce((a,b)=>a+b,0) + (numCols * padX * 2);
  let rowHeight = fontSize + padY * 2;
  let totalHeight = (margin * 2) + (rows.length * rowHeight);
  
  can.width = totalWidth;
  can.height = totalHeight;
  
  // Reset context properties after resizing canvas
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, can.width, can.height);
  
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  ctx.shadowColor = "orange";
  ctx.shadowBlur = 6;
  ctx.lineWidth = Math.max(2, fontSize * 0.05);
  ctx.font = `900 ${fontSize}px "Times New Roman",serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  
  let currentY = margin;
  for (let r = 0; r < rows.length; r++) {
    let currentX = margin;
    for (let c = 0; c < numCols; c++) {
      let cellWidth = colWidths[c] + (padX * 2);
      ctx.strokeRect(currentX, currentY, cellWidth, rowHeight);
      
      let cellText = rows[r][c] || "";
      ctx.fillText(cellText, currentX + (cellWidth / 2), currentY + (rowHeight / 2));
      
      currentX += cellWidth;
    }
    currentY += rowHeight;
  }
  
  if (typeof StackBlur !== 'undefined') {
    StackBlur.canvasRGBA(can, 0, 0, can.width, can.height, 1);
  }
}

function generate_table() {
  let can = document.getElementById('eva-table');
  if (!can) return;
  let textEl = document.getElementById('tableText');
  let fontSizeEl = document.getElementById('tableFontSize');
  
  let text = textEl ? textEl.value : "";
  let fontSize = fontSizeEl ? parseInt(fontSizeEl.value) || 60 : 60;
  
  draw_table(can, text, fontSize);
}

function download_table(el) {
  generate_table();
  let can = document.getElementById('eva-table');
  if (can) {
    el.href = can.toDataURL("image/png");
  }
}

generate_table();
setTimeout(function() {
  return generate_table();
}, 100);

function draw_card_text(can, title, bodyText, fontSize, cardWidth) {
  let ctx = can.getContext('2d');
  let titleFontSize = fontSize * 1.5;
  let margin = 60;
  
  // Measure body text wrapping to calculate height
  can.width = cardWidth;
  let bodyMaxWidth = can.width - (margin * 2);
  
  ctx.font = `900 ${fontSize}px "Times New Roman",serif`;
  let paragraphs = bodyText.split('\n');
  let bodyLines = [];
  
  for (let p = 0; p < paragraphs.length; p++) {
    let words = paragraphs[p].split(' ');
    if (words.length === 0 || words[0] === "") {
        bodyLines.push("");
        continue;
    }
    let currentLine = words[0];
    
    for (let i = 1; i < words.length; i++) {
      let word = words[i];
      let width = ctx.measureText(currentLine + " " + word).width;
      if (width < bodyMaxWidth) {
        currentLine += " " + word;
      } else {
        bodyLines.push(currentLine);
        currentLine = word;
      }
    }
    bodyLines.push(currentLine);
  }
  
  let titleHeight = titleFontSize * 1.5;
  let bodyLineHeight = fontSize * 1.4;
  let totalBodyHeight = bodyLines.length * bodyLineHeight;
  
  // Calculate total canvas height
  can.height = margin + titleHeight + (fontSize) + totalBodyHeight + margin;
  
  // Background
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, can.width, can.height);
  
  // Glow settings
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  ctx.shadowColor = "orange";
  ctx.shadowBlur = 6;
  
  // Draw Title (Centered)
  ctx.font = `900 ${titleFontSize}px "Times New Roman",serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  
  // If title is too long, squash it
  let titleWidth = ctx.measureText(title).width;
  if (titleWidth > bodyMaxWidth) {
    ctx.fillText(title, can.width / 2, margin, bodyMaxWidth);
  } else {
    ctx.fillText(title, can.width / 2, margin);
  }
  
  // Draw a dividing line under title
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, margin + titleHeight);
  ctx.lineTo(can.width - margin, margin + titleHeight);
  ctx.stroke();
  
  // Draw Body (Left Aligned)
  ctx.font = `900 ${fontSize}px "Times New Roman",serif`;
  ctx.textAlign = "left";
  
  let startY = margin + titleHeight + (fontSize);
  for (let n = 0; n < bodyLines.length; n++) {
    ctx.fillText(bodyLines[n], margin, startY + (n * bodyLineHeight));
  }
  
  // Draw an outline around the whole card
  let cardPad = 20;
  ctx.lineWidth = Math.max(3, fontSize * 0.08);
  ctx.strokeRect(cardPad, cardPad, can.width - (cardPad * 2), can.height - (cardPad * 2));
  
  if (typeof StackBlur !== 'undefined') {
    StackBlur.canvasRGBA(can, 0, 0, can.width, can.height, 1);
  }
}

function generate_card_text() {
  let can = document.getElementById('eva-card');
  if (!can) return;
  
  let titleEl = document.getElementById('cardTitleText');
  let bodyEl = document.getElementById('cardBodyText');
  let fontSizeEl = document.getElementById('cardFontSize');
  let widthEl = document.getElementById('cardWidth');
  
  let title = titleEl ? titleEl.value : "";
  let body = bodyEl ? bodyEl.value : "";
  let fontSize = fontSizeEl ? parseInt(fontSizeEl.value) || 40 : 40;
  let cardWidth = widthEl ? parseInt(widthEl.value) || 900 : 900;
  
  draw_card_text(can, title, body, fontSize, cardWidth);
}

function download_card_text(el) {
  generate_card_text();
  let can = document.getElementById('eva-card');
  if (can) {
    el.href = can.toDataURL("image/png");
  }
}

generate_card_text();
setTimeout(function() {
  return generate_card_text();
}, 100);

