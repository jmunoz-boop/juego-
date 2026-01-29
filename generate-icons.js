const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

class IconGenerator {
  constructor() {
    this.sourceIcon = path.join(__dirname, 'icon-source.png');
    this.outputDir = path.join(__dirname, 'icons');
    
    // Tamaños de iconos requeridos
    this.sizes = [72, 96, 128, 144, 152, 192, 384, 512];
  }
  
  async generate() {
    console.log('🎨 Generando iconos para PWA...\n');
    
    // Verificar si existe el icono fuente
    if (!fs.existsSync(this.sourceIcon)) {
      console.log('⚠️  No se encontró icon-source.png');
      console.log('📝 Creando icono temporal...');
      await this.createTempIcon();
    }
    
    // Crear directorio de salida
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
    
    // Generar cada tamaño
    for (const size of this.sizes) {
      await this.generateIcon(size);
    }
    
    console.log('\n✅ Iconos generados exitosamente!');
    console.log('📁 Encontrados en: icons/');
  }
  
  async createTempIcon() {
    // Crear un icono temporal con canvas
    const { createCanvas } = require('canvas');
    const canvas = createCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    
    // Fondo
    const gradient = ctx.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, '#00ffcc');
    gradient.addColorStop(1, '#0099cc');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    
    // Nave espacial
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(256, 100);
    ctx.lineTo(150, 350);
    ctx.lineTo(362, 350);
    ctx.closePath();
    ctx.fill();
    
    // Detalles
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(240, 200, 32, 150);
    
    // Guardar
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(this.sourceIcon, buffer);
  }
  
  async generateIcon(size) {
    const outputFile = path.join(this.outputDir, `icon-${size}x${size}.png`);
    
    try {
      await sharp(this.sourceIcon)
        .resize(size, size)
        .png()
        .toFile(outputFile);
      
      console.log(`✅ Icono ${size}x${size} generado`);
    } catch (error) {
      console.error(`❌ Error generando icono ${size}x${size}:`, error.message);
    }
  }
}

// Ejecutar generador
const generator = new IconGenerator();
generator.generate().catch(console.error);