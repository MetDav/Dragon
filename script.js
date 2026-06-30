const canvas = document.getElementById('dragonCanvas');
const ctx = canvas.getContext('2d');

// Configurar tamaño del canvas
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Variables globales
let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;
let mousePressed = false;
let health = 100;
let time = 0;

// Seguimiento del mouse
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    
    document.getElementById('mouseX').textContent = Math.round(mouseX);
    document.getElementById('mouseY').textContent = Math.round(mouseY);
});

document.addEventListener('mousedown', (e) => {
    mousePressed = true;
});

document.addEventListener('mouseup', (e) => {
    mousePressed = false;
});

// Clase del dragón con estructura esquelética
class Dragon {
    constructor(x, y) {
        this.headX = x;
        this.headY = y;
        this.vx = 0;
        this.vy = 0;
        
        // Crear espina dorsal (columna vertebral)
        this.spineSegments = [];
        for (let i = 0; i < 15; i++) {
            this.spineSegments.push({
                x: x - i * 20,
                y: y,
                vx: 0,
                vy: 0
            });
        }
    }
    
    update() {
        // Mover cabeza hacia el mouse
        const dx = mouseX - this.headX;
        const dy = mouseY - this.headY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 5) {
            this.vx += (dx / distance) * 0.4;
            this.vy += (dy / distance) * 0.4;
        }
        
        // Aplicar fricción
        this.vx *= 0.92;
        this.vy *= 0.92;
        
        // Limitar velocidad
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > 6) {
            this.vx = (this.vx / speed) * 6;
            this.vy = (this.vy / speed) * 6;
        }
        
        this.headX += this.vx;
        this.headY += this.vy;
        
        // Mantener la cabeza dentro del canvas
        this.headX = Math.max(40, Math.min(canvas.width - 40, this.headX));
        this.headY = Math.max(40, Math.min(canvas.height - 40, this.headY));
        
        // Actualizar segmentos de la espina dorsal
        this.spineSegments[0].x = this.headX;
        this.spineSegments[0].y = this.headY;
        
        for (let i = 1; i < this.spineSegments.length; i++) {
            const current = this.spineSegments[i];
            const prev = this.spineSegments[i - 1];
            
            // Mantener distancia entre segmentos
            const dx = prev.x - current.x;
            const dy = prev.y - current.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const targetDistance = 18;
            
            if (distance > targetDistance) {
                current.x += (dx / distance) * (distance - targetDistance);
                current.y += (dy / distance) * (distance - targetDistance);
            }
            
            // Movimiento ondulante
            const wave = Math.sin(time * 0.05 + i * 0.4) * 15;
            const perpX = -dy / distance || 0;
            const perpY = dx / distance || 0;
            current.x += perpX * wave * 0.05;
            current.y += perpY * wave * 0.05;
        }
    }
    
    draw() {
        ctx.strokeStyle = '#a0a0a0';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Dibujar espina dorsal
        ctx.beginPath();
        ctx.moveTo(this.spineSegments[0].x, this.spineSegments[0].y);
        for (let i = 1; i < this.spineSegments.length; i++) {
            ctx.lineTo(this.spineSegments[i].x, this.spineSegments[i].y);
        }
        ctx.stroke();
        
        // Dibujar costillas
        for (let i = 0; i < this.spineSegments.length; i++) {
            const segment = this.spineSegments[i];
            const nextSegment = this.spineSegments[i + 1] || segment;
            
            // Dirección de la espina dorsal
            const dirX = nextSegment.x - segment.x;
            const dirY = nextSegment.y - segment.y;
            const length = Math.sqrt(dirX * dirX + dirY * dirY);
            
            // Perpendicular
            const perpX = -dirY / (length || 1);
            const perpY = dirX / (length || 1);
            
            // Longitud de costillas (más largas al frente)
            const ribLength = Math.max(10 - i * 0.8, 3);
            
            // Dibujar costillas a ambos lados
            for (let side = -1; side <= 1; side += 2) {
                const wave = Math.sin(time * 0.05 + i * 0.4);
                const ribX = segment.x + perpX * ribLength * side * (1 + wave * 0.3);
                const ribY = segment.y + perpY * ribLength * side * (1 + wave * 0.3);
                
                ctx.strokeStyle = '#707070';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(segment.x, segment.y);
                ctx.lineTo(ribX, ribY);
                ctx.stroke();
            }
        }
        
        // Dibujar cabeza
        ctx.fillStyle = '#505050';
        ctx.strokeStyle = '#a0a0a0';
        ctx.lineWidth = 2;
        
        const headSize = 15;
        const angleToMouse = Math.atan2(mouseY - this.headY, mouseX - this.headX);
        
        // Triángulo de cabeza
        ctx.beginPath();
        ctx.moveTo(
            this.headX + Math.cos(angleToMouse) * headSize,
            this.headY + Math.sin(angleToMouse) * headSize
        );
        ctx.lineTo(
            this.headX + Math.cos(angleToMouse + 2.2) * headSize,
            this.headY + Math.sin(angleToMouse + 2.2) * headSize
        );
        ctx.lineTo(
            this.headX + Math.cos(angleToMouse - 2.2) * headSize,
            this.headY + Math.sin(angleToMouse - 2.2) * headSize
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Ojos
        ctx.fillStyle = '#ffffff';
        const eyeDistance = 8;
        for (let i = -1; i <= 1; i += 2) {
            const eyeX = this.headX + Math.cos(angleToMouse - Math.PI / 6) * 5 + 
                         Math.cos(angleToMouse + Math.PI / 2) * eyeDistance * i;
            const eyeY = this.headY + Math.sin(angleToMouse - Math.PI / 6) * 5 + 
                         Math.sin(angleToMouse + Math.PI / 2) * eyeDistance * i;
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, 2.5, 0, Math.PI * 2);
            ctx.fill();
            
            // Pupila
            ctx.fillStyle = '#000000';
            const pupilX = eyeX + Math.cos(angleToMouse) * 1;
            const pupilY = eyeY + Math.sin(angleToMouse) * 1;
            ctx.beginPath();
            ctx.arc(pupilX, pupilY, 1.2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffffff';
        }
        
        // Dibujar patas
        this.drawLegs();
    }
    
    drawLegs() {
        ctx.strokeStyle = '#707070';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        
        // Patas delanteras
        for (let legIndex = 0; legIndex < 4; legIndex++) {
            const segmentIndex = Math.floor(legIndex / 2 * 4);
            const segment = this.spineSegments[Math.min(segmentIndex, this.spineSegments.length - 1)];
            
            const nextSegment = this.spineSegments[Math.min(segmentIndex + 1, this.spineSegments.length - 1)];
            const dirX = nextSegment.x - segment.x;
            const dirY = nextSegment.y - segment.y;
            const length = Math.sqrt(dirX * dirX + dirY * dirY);
            
            const perpX = -dirY / (length || 1);
            const perpY = dirX / (length || 1);
            
            const side = (legIndex % 2) === 0 ? 1 : -1;
            const legLength = 25 - legIndex * 2;
            
            // Codo
            const elbowX = segment.x + perpX * 20 * side;
            const elbowY = segment.y + perpY * 20 * side;
            
            // Pata (con oscilación)
            const footWave = Math.sin(time * 0.08 + legIndex * Math.PI / 2) * 8;
            const footX = elbowX + Math.cos(angleToMouse) * legLength + footWave;
            const footY = elbowY + Math.sin(angleToMouse) * legLength + footWave;
            
            // Dibujar pata
            ctx.beginPath();
            ctx.moveTo(segment.x, segment.y);
            ctx.lineTo(elbowX, elbowY);
            ctx.lineTo(footX, footY);
            ctx.stroke();
        }
    }
}

// Crear dragón
const dragon = new Dragon(canvas.width / 2, canvas.height / 2);
let angleToMouse = 0;

// Función de animación
function animate() {
    time++;
    
    // Limpiar canvas
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Actualizar y dibujar dragón
    dragon.update();
    angleToMouse = Math.atan2(mouseY - dragon.headY, mouseX - dragon.headX);
    dragon.draw();
    
    // Información en pantalla
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 12px Arial';
    ctx.fillText(`Health: ${health}`, 15, 25);
    
    requestAnimationFrame(animate);
}

animate();
