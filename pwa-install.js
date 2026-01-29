// PWA Installation Script
class PWAInstall {
  constructor() {
    this.deferredPrompt = null;
    this.isInstalled = false;
    this.isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    
    this.init();
  }
  
  init() {
    // Verificar si ya está instalado
    if (this.isStandalone || window.navigator.standalone) {
      this.isInstalled = true;
      console.log('App ya está instalada');
      return;
    }
    
    // Escuchar evento beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e) => {
      console.log('beforeinstallprompt fired');
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallButton();
    });
    
    // Escuchar evento appinstalled
    window.addEventListener('appinstalled', (evt) => {
      console.log('App instalada exitosamente');
      this.isInstalled = true;
      this.hideInstallButton();
    });
    
    // Inicializar botón de instalación
    this.setupInstallButton();
    
    // Detectar si está en móvil
    this.isMobile = this.detectMobile();
    
    // Crear controles táctiles si es móvil
    if (this.isMobile) {
      this.createTouchControls();
    }
  }
  
  detectMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }
  
  showInstallButton() {
    const installButton = document.getElementById('installButton');
    if (installButton) {
      installButton.classList.add('show');
    }
  }
  
  hideInstallButton() {
    const installButton = document.getElementById('installButton');
    if (installButton) {
      installButton.classList.remove('show');
    }
  }
  
  setupInstallButton() {
    const installButton = document.getElementById('installButton');
    if (installButton) {
      installButton.addEventListener('click', async () => {
        await this.promptInstall();
      });
    }
  }
  
  async promptInstall() {
    if (!this.deferredPrompt) {
      alert('Tu navegador no soporta instalación de PWA o ya está instalada.');
      return;
    }
    
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('Usuario aceptó la instalación');
      this.isInstalled = true;
      this.hideInstallButton();
    } else {
      console.log('Usuario rechazó la instalación');
    }
    
    this.deferredPrompt = null;
  }
  
  createTouchControls() {
    console.log('Creando controles táctiles para móvil...');
    
    // Los controles táctiles ya están en el HTML
    // Solo necesitamos añadir la funcionalidad
    
    const touchUp = document.getElementById('touchUp');
    const touchLeft = document.getElementById('touchLeft');
    const touchDown = document.getElementById('touchDown');
    const touchRight = document.getElementById('touchRight');
    const touchShoot = document.getElementById('touchShoot');
    const touchPause = document.getElementById('touchPause');
    
    // Función auxiliar para manejar toques
    const addTouchEvents = (element, key, isShoot = false) => {
      if (!element) return;
      
      const handleStart = (e) => {
        e.preventDefault();
        if (isShoot && window.player && window.player.canShoot) {
          window.shootBullet();
          window.player.canShoot = false;
          window.player.shootCooldown = 10;
        } else {
          window.keys[key] = true;
        }
        element.style.opacity = '0.7';
      };
      
      const handleEnd = (e) => {
        e.preventDefault();
        if (!isShoot) {
          window.keys[key] = false;
        }
        element.style.opacity = '1';
      };
      
      // Eventos táctiles
      element.addEventListener('touchstart', handleStart, { passive: false });
      element.addEventListener('touchend', handleEnd, { passive: false });
      element.addEventListener('touchcancel', handleEnd, { passive: false });
      
      // Eventos de ratón (para testing)
      element.addEventListener('mousedown', handleStart);
      element.addEventListener('mouseup', handleEnd);
      element.addEventListener('mouseleave', handleEnd);
    };
    
    // Asignar eventos
    addTouchEvents(touchUp, 'ArrowUp');
    addTouchEvents(touchLeft, 'ArrowLeft');
    addTouchEvents(touchDown, 'ArrowDown');
    addTouchEvents(touchRight, 'ArrowRight');
    addTouchEvents(touchShoot, 'x', true);
    
    // Botón de pausa
    if (touchPause) {
      touchPause.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (window.gameState === "playing") {
          window.gameState = "paused";
        } else if (window.gameState === "paused") {
          window.gameState = "playing";
        }
      }, { passive: false });
      
      touchPause.addEventListener('mousedown', (e) => {
        e.preventDefault();
        if (window.gameState === "playing") {
          window.gameState = "paused";
        } else if (window.gameState === "paused") {
          window.gameState = "playing";
        }
      });
    }
    
    // Prevenir acciones por defecto
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    }, { passive: false });
    
    document.addEventListener('touchmove', (e) => {
      if (e.target.classList.contains('touch-btn')) {
        e.preventDefault();
      }
    }, { passive: false });
    
    document.addEventListener('contextmenu', (e) => {
      if (e.target.classList.contains('touch-btn')) {
        e.preventDefault();
      }
    });
    
    console.log('Controles táctiles creados');
  }
  
  checkInstallStatus() {
    return this.isInstalled;
  }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  window.pwaInstall = new PWAInstall();
  
  // Registrar Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('Service Worker registrado con éxito:', registration.scope);
      })
      .catch(error => {
        console.log('Error al registrar Service Worker:', error);
        // Intentar con sw.js como fallback
        navigator.serviceWorker.register('/sw.js')
          .then(registration => {
            console.log('Service Worker fallback registrado:', registration.scope);
          });
      });
  }
});