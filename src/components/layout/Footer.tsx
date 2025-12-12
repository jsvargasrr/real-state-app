import Link from 'next/link';
import { Home } from 'lucide-react';

export function Footer() {
  return (
    <footer style={{ 
      backgroundColor: '#1a1a1a', 
      color: 'white', 
      padding: '48px 0',
      marginTop: 'auto'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '32px' 
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                backgroundColor: '#FF385C', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                <Home style={{ width: '20px', height: '20px', color: 'white' }} />
              </div>
              <span style={{ fontSize: '20px', fontWeight: 600 }}>Million Luxury</span>
            </div>
            <p style={{ color: '#9ca3af' }}>
              Soluciones inmobiliarias premium para compradores y vendedores exigentes.
            </p>
          </div>
          <div>
            <h4 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Enlaces Rápidos</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><Link href="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>Propiedades</Link></li>
              <li><Link href="/owners" style={{ color: '#9ca3af', textDecoration: 'none' }}>Propietarios</Link></li>
              <li><Link href="/properties/new" style={{ color: '#9ca3af', textDecoration: 'none' }}>Publicar Propiedad</Link></li>
            </ul>
          </div>
          <div>
            <h4 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Contacto</h4>
            <p style={{ color: '#9ca3af' }}>
              contacto@millionluxury.com<br />
              Colombia
            </p>
          </div>
        </div>
        <div style={{ 
          borderTop: '1px solid #374151', 
          marginTop: '32px', 
          paddingTop: '32px', 
          textAlign: 'center', 
          color: '#6b7280' 
        }}>
          <p>&copy; 2024 Million Luxury. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
