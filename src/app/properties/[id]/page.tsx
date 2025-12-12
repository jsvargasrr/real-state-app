'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MapPin, Edit3, ChevronLeft, ChevronRight } from 'lucide-react';
import { propertyService, reservationService } from '@/services';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import type { Property, Reservation, CreateReservationRequest } from '@/types';

const defaultImages = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
];

export default function PropertyDetailPage() {
  const params = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [reserving, setReserving] = useState(false);
  const [modal, setModal] = useState<{ isOpen: boolean; type: 'success' | 'error' | 'warning'; title: string; message: string }>({
    isOpen: false, type: 'success', title: '', message: ''
  });
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (params.id) {
      loadData(params.id as string);
    }
  }, [params.id]);

  const loadData = async (id: string) => {
    setLoading(true);
    try {
      const [propertyResult, reservationsResult] = await Promise.all([
        propertyService.getById(id),
        reservationService.getByProperty(id).catch(() => [])
      ]);
      setProperty(propertyResult);
      setReservations(reservationsResult);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const isDateBlocked = (date: Date) => {
    return reservations.some(r => {
      const checkInDate = new Date(r.checkIn);
      const checkOutDate = new Date(r.checkOut);
      return date >= checkInDate && date < checkOutDate;
    });
  };

  const handleReserve = async () => {
    if (!property || !checkIn || !checkOut || !guestName || !guestEmail) {
      setModal({ isOpen: true, type: 'warning', title: 'Información Incompleta', message: 'Por favor complete todos los campos: nombre, correo, fecha de entrada y salida.' });
      return;
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkInDate >= checkOutDate) {
      setModal({ isOpen: true, type: 'error', title: 'Fechas Inválidas', message: 'La fecha de salida debe ser posterior a la fecha de entrada.' });
      return;
    }

    for (let d = new Date(checkInDate); d < checkOutDate; d.setDate(d.getDate() + 1)) {
      if (isDateBlocked(d)) {
        setModal({ isOpen: true, type: 'error', title: 'Fechas No Disponibles', message: 'Algunas de las fechas seleccionadas ya están reservadas. Por favor elija fechas diferentes.' });
        return;
      }
    }

    setReserving(true);
    try {
      const request: CreateReservationRequest = {
        guestName,
        guestEmail,
        checkIn,
        checkOut,
        guests
      };
      await reservationService.create(property.idProperty, request);
      setModal({ isOpen: true, type: 'success', title: '¡Reserva Confirmada!', message: `Su reserva del ${checkIn} al ${checkOut} ha sido confirmada. Se enviará un correo de confirmación a ${guestEmail}.` });
      setCheckIn('');
      setCheckOut('');
      setGuestName('');
      setGuestEmail('');
      setGuests(1);
      await loadData(property.idProperty);
    } catch {
      setModal({ isOpen: true, type: 'error', title: 'Error en la Reserva', message: 'No se pudo completar la reserva. Las fechas pueden ya no estar disponibles.' });
    } finally {
      setReserving(false);
    }
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPadding = firstDay.getDay();
    const days = [];

    for (let i = 0; i < startPadding; i++) {
      days.push(<div key={`pad-${i}`} style={{ padding: '8px' }} />);
    }

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const date = new Date(year, month, d);
      const blocked = isDateBlocked(date);
      const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
      
      days.push(
        <div
          key={d}
          style={{
            padding: '8px',
            textAlign: 'center',
            borderRadius: '50%',
            backgroundColor: blocked ? '#fecaca' : 'transparent',
            color: blocked ? '#991b1b' : isPast ? '#d1d5db' : '#1a1a1a',
            textDecoration: blocked ? 'line-through' : 'none',
            cursor: blocked || isPast ? 'not-allowed' : 'default',
            fontSize: '14px',
          }}
        >
          {d}
        </div>
      );
    }

    return days;
  };

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  if (loading) {
    return (
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ height: '320px', backgroundColor: '#e5e7eb', borderRadius: '12px', marginBottom: '24px' }} />
      </div>
    );
  }

  if (!property) {
    return (
      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 16px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 600 }}>Propiedad no encontrada</h1>
        <Link href="/" style={{ color: '#FF385C', textDecoration: 'none' }}>Volver al inicio</Link>
      </div>
    );
  }

  const images = property.images && property.images.length > 0
    ? property.images.filter(img => img.enabled).map(img => img.file)
    : defaultImages;

  const nights = checkIn && checkOut ? Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24))) : 0;
  const pricePerNight = property.price / 30;
  const totalPrice = pricePerNight * nights;

  return (
    <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 16px' }}>
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#6b7280', textDecoration: 'none', marginBottom: '16px', fontSize: '14px' }}>
        <ArrowLeft style={{ width: '14px', height: '14px' }} />
        Volver
      </Link>

      <h1 style={{ fontSize: '24px', fontWeight: 600, color: '#1a1a1a', marginBottom: '8px' }}>{property.name}</h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280', marginBottom: '16px', fontSize: '14px' }}>
        <MapPin style={{ width: '14px', height: '14px' }} />
        <span>{property.address}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '6px', marginBottom: '24px', borderRadius: '12px', overflow: 'hidden', height: '320px' }}>
        <div style={{ gridRow: 'span 2' }}>
          <img src={images[0]} alt={property.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        {images.slice(1, 5).map((img, i) => (
          <img key={i} src={img} alt={`${property.name} ${i + 2}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '48px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #e5e7eb', marginBottom: '16px' }}>
            <div>
              <p style={{ fontSize: '18px', fontWeight: 600, color: '#1a1a1a' }}>
                Propiedad de {property.ownerName || property.owner?.name || 'Propietario'}
              </p>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>
                Construida en {property.year} · Código: {property.codeInternal}
              </p>
            </div>
            <div style={{
                width: '48px',
                height: '48px',
                background: 'linear-gradient(135deg, #FF385C, #BD1E59)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '18px',
                fontWeight: 600,
              }}>
                {(property.ownerName || property.owner?.name || 'O').charAt(0).toUpperCase()}
              </div>
          </div>

          <div style={{ paddingBottom: '16px', borderBottom: '1px solid #e5e7eb', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '12px' }}>Calendario de Disponibilidad</h3>
            <div style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                  <ChevronLeft style={{ width: '20px', height: '20px' }} />
                </button>
                <span style={{ fontWeight: 600 }}>{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</span>
                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                  <ChevronRight style={{ width: '20px', height: '20px' }} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '8px' }}>
                {['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'].map(d => (
                  <div key={d} style={{ textAlign: 'center', fontSize: '12px', fontWeight: 600, color: '#6b7280', padding: '4px' }}>{d}</div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
                {renderCalendar()}
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '12px', color: '#6b7280' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#fecaca', borderRadius: '50%' }} />
                  Reservado
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: 'white', border: '1px solid #d1d5db', borderRadius: '50%' }} />
                  Disponible
                </div>
              </div>
            </div>
          </div>

          <Link
            href={`/properties/${property.idProperty}/edit`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 16px',
              backgroundColor: '#f3f4f6',
              color: '#4b5563',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <Edit3 style={{ width: '16px', height: '16px' }} />
            Editar Propiedad
          </Link>
        </div>

        <div>
          <div style={{ position: 'sticky', top: '80px', padding: '20px', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
            <div style={{ marginBottom: '16px' }}>
              <span style={{ fontSize: '20px', fontWeight: 700 }}>{formatPrice(pricePerNight)}</span>
              <span style={{ color: '#6b7280', fontSize: '14px' }}> / noche</span>
            </div>

            <div style={{ border: '1px solid #d1d5db', borderRadius: '8px', marginBottom: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div style={{ padding: '10px', borderRight: '1px solid #d1d5db' }}>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', color: '#6b7280' }}>Entrada</label>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', fontSize: '14px', marginTop: '2px', backgroundColor: 'transparent' }} />
                </div>
                <div style={{ padding: '10px' }}>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', color: '#6b7280' }}>Salida</label>
                  <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} style={{ width: '100%', border: 'none', outline: 'none', fontSize: '14px', marginTop: '2px', backgroundColor: 'transparent' }} />
                </div>
              </div>
              <div style={{ borderTop: '1px solid #d1d5db', padding: '10px' }}>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', color: '#6b7280' }}>Personas</label>
                <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} style={{ width: '100%', border: 'none', outline: 'none', fontSize: '14px', marginTop: '2px', backgroundColor: 'transparent', cursor: 'pointer', appearance: 'none', backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'%236b7280\' d=\'M6 8L2 4h8z\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0 center', paddingRight: '20px' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <input
                type="text"
                placeholder="Tu nombre"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', marginBottom: '8px', outline: 'none', boxSizing: 'border-box' }}
              />
              <input
                type="email"
                placeholder="Tu correo electrónico"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                style={{ width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <button
              onClick={handleReserve}
              disabled={reserving}
              style={{
                width: '100%',
                padding: '12px',
                background: 'linear-gradient(to right, #FF385C, #E31C5F)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer',
                opacity: reserving ? 0.7 : 1,
              }}
            >
              {reserving ? 'Reservando...' : 'Reservar'}
            </button>

            {nights > 0 && (
              <div style={{ marginTop: '16px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#6b7280', textDecoration: 'underline' }}>{formatPrice(pricePerNight)} x {nights} {nights === 1 ? 'noche' : 'noches'}</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #e5e7eb', fontWeight: 600 }}>
                  <span>Total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />
    </div>
  );
}
