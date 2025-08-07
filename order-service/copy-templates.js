const fs = require('fs');
const path = require('path');

// Create dist/templates directory if it doesn't exist
const distTemplatesDir = path.join(__dirname, 'dist', 'templates');
if (!fs.existsSync(distTemplatesDir)) {
  fs.mkdirSync(distTemplatesDir, { recursive: true });
}

// Copy templates from templates to dist/templates
const srcTemplatesDir = path.join(__dirname, 'templates');
const templates = ['welcome.hbs', 'order-confirmation.hbs'];

templates.forEach(template => {
  const srcPath = path.join(srcTemplatesDir, template);
  const destPath = path.join(distTemplatesDir, template);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`✅ Copied ${template} to dist/templates/`);
  } else {
    console.log(`❌ Template ${template} not found in src/templates/`);
  }
}); 