'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, BarChart3, PlusCircle } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Propiedades', icon: Home },
  { path: '/owners', label: 'Propietarios', icon: Users },
  { path: '/analytics', label: 'Estadísticas', icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav style={{ 
      backgroundColor: 'white', 
      borderBottom: '1px solid #f3f4f6', 
      position: 'sticky', 
      top: 0, 
      zIndex: 50 
    }}>
      <div style={{ 
        maxWidth: '1280px', 
        margin: '0 auto', 
        padding: '0 16px' 
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          height: '64px' 
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              backgroundColor: '#1a1a1a', 
              borderRadius: '8px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <Home style={{ width: '20px', height: '20px', color: 'white' }} />
            </div>
            <span style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a1a' }}>
              Million Luxury
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                style={{
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: pathname === item.path ? '#FF385C' : '#6b7280',
                  transition: 'color 0.2s'
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <Link
            href="/properties/new"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#FF385C',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 500,
              textDecoration: 'none',
              transition: 'background-color 0.2s'
            }}
          >
            <PlusCircle style={{ width: '16px', height: '16px' }} />
            Publicar Propiedad
          </Link>
        </div>
      </div>
    </nav>
  );
}
