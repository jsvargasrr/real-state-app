'use client';

import { useState, useEffect } from 'react';
import { Users, Plus, MapPin, Calendar, X, Edit3 } from 'lucide-react';
import { ownerService } from '@/services';
import type { Owner, CreateOwnerRequest } from '@/types';

export default function OwnersPage() {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);

  useEffect(() => {
    loadOwners();
  }, []);

  const loadOwners = async () => {
    setLoading(true);
    try {
      const result = await ownerService.list();
      setOwners(result);
    } catch (err) {
      setError('Error al cargar propietarios');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOwner = async (data: CreateOwnerRequest) => {
    try {
      await ownerService.create(data);
      await loadOwners();
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '30px', fontWeight: 600, color: '#1a1a1a' }}>Propietarios</h1>
          <p style={{ color: '#6b7280', marginTop: '4px' }}>Gestiona los propietarios y su información</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 20px',
            backgroundColor: '#FF385C',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Plus style={{ width: '20px', height: '20px' }} />
          Agregar Propietario
        </button>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '56px', height: '56px', backgroundColor: '#e5e7eb', borderRadius: '50%' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: '20px', backgroundColor: '#e5e7eb', borderRadius: '4px', width: '75%', marginBottom: '8px' }} />
                  <div style={{ height: '16px', backgroundColor: '#e5e7eb', borderRadius: '4px', width: '50%' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : owners.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', backgroundColor: '#f9fafb', borderRadius: '16px' }}>
          <div style={{ width: '80px', height: '80px', backgroundColor: '#f3f4f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Users style={{ width: '40px', height: '40px', color: '#9ca3af' }} />
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#1f2937', marginBottom: '8px' }}>Aún no hay propietarios</h3>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>Agrega tu primer propietario para comenzar.</p>
          <button
            onClick={() => setShowModal(true)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#FF385C',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Agregar Primer Propietario
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {owners.map((owner) => (
            <div
              key={owner.idOwner}
              style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                border: '1px solid #f3f4f6',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  background: 'linear-gradient(135deg, #FF385C, #BD1E59)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '20px',
                  fontWeight: 600,
                  overflow: 'hidden',
                }}>
                  {owner.photo ? (
                    <img src={owner.photo} alt={owner.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    owner.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#1a1a1a' }}>{owner.name}</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>Propietario</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', color: '#4b5563' }}>
                  <MapPin style={{ width: '16px', height: '16px', color: '#9ca3af', marginTop: '2px', flexShrink: 0 }} />
                  <span>{owner.address}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#4b5563' }}>
                  <Calendar style={{ width: '16px', height: '16px', color: '#9ca3af', flexShrink: 0 }} />
                  <span>Nacido el {formatDate(owner.birthday)}</span>
                </div>
              </div>

              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f3f4f6' }}>
                <button
                  onClick={() => setEditingOwner(owner)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#4b5563',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                >
                  <Edit3 style={{ width: '16px', height: '16px' }} />
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showModal || editingOwner) && (
        <OwnerModal
          owner={editingOwner || undefined}
          onSubmit={handleCreateOwner}
          onClose={() => { setShowModal(false); setEditingOwner(null); }}
        />
      )}
    </div>
  );
}

interface OwnerModalProps {
  owner?: Owner;
  onSubmit: (data: CreateOwnerRequest) => void;
  onClose: () => void;
}

function OwnerModal({ owner, onSubmit, onClose }: OwnerModalProps) {
  const [formData, setFormData] = useState<CreateOwnerRequest>({
    name: owner?.name || '',
    address: owner?.address || '',
    birthday: owner?.birthday ? owner.birthday.split('T')[0] : '',
    photo: owner?.photo || '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.address || !formData.birthday) return;
    setSubmitting(true);
    await onSubmit(formData);
    setSubmitting(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
      <div style={{ backgroundColor: 'white', borderRadius: '16px', width: '100%', maxWidth: '448px', padding: '24px', position: 'relative' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '16px', right: '16px', color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <X style={{ width: '24px', height: '24px' }} />
        </button>

        <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px' }}>
          {owner ? 'Editar Propietario' : 'Nuevo Propietario'}
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Nombre Completo *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Juan Pérez"
              required
              style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: '12px', fontSize: '16px', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Dirección *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Calle 123 #45-67, Bogotá"
              required
              style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: '12px', fontSize: '16px', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Fecha de Nacimiento *</label>
            <input
              type="date"
              value={formData.birthday}
              onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
              required
              style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: '12px', fontSize: '16px', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>URL de Foto</label>
            <input
              type="url"
              value={formData.photo || ''}
              onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
              placeholder="https://example.com/photo.jpg"
              style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: '12px', fontSize: '16px', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', paddingTop: '16px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, padding: '12px', border: '1px solid #d1d5db', borderRadius: '12px', fontWeight: 600, backgroundColor: 'white', cursor: 'pointer' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ flex: 1, padding: '12px', backgroundColor: '#FF385C', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', opacity: submitting ? 0.5 : 1 }}
            >
              {submitting ? 'Guardando...' : owner ? 'Guardar Cambios' : 'Crear Propietario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
