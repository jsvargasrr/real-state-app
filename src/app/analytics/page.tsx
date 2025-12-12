'use client';

import { useState, useEffect } from 'react';
import { Building, Users, DollarSign, TrendingUp } from 'lucide-react';
import { propertyService, ownerService } from '@/services';
import type { Property, Owner } from '@/types';

export default function AnalyticsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [propertiesResult, ownersResult] = await Promise.all([
        propertyService.list({ pageSize: 100 }),
        ownerService.list(),
      ]);
      setProperties(propertiesResult.items);
      setOwners(ownersResult);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const totalValue = properties.reduce((sum, p) => sum + p.price, 0);
  const avgPrice = properties.length > 0 ? totalValue / properties.length : 0;

  if (loading) {
    return (
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 16px' }}>
        <div style={{ height: '32px', backgroundColor: '#e5e7eb', borderRadius: '8px', width: '200px', marginBottom: '32px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ height: '128px', backgroundColor: '#e5e7eb', borderRadius: '12px' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '30px', fontWeight: 700, color: '#1a1a1a' }}>Analytics Dashboard</h1>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>Overview of your property portfolio</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#dbeafe', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building style={{ width: '24px', height: '24px', color: '#2563eb' }} />
            </div>
            <span style={{ color: '#6b7280', fontSize: '14px' }}>Total Properties</span>
          </div>
          <span style={{ fontSize: '32px', fontWeight: 700, color: '#1a1a1a' }}>{properties.length}</span>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#dcfce7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users style={{ width: '24px', height: '24px', color: '#16a34a' }} />
            </div>
            <span style={{ color: '#6b7280', fontSize: '14px' }}>Total Owners</span>
          </div>
          <span style={{ fontSize: '32px', fontWeight: 700, color: '#1a1a1a' }}>{owners.length}</span>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#fef3c7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign style={{ width: '24px', height: '24px', color: '#d97706' }} />
            </div>
            <span style={{ color: '#6b7280', fontSize: '14px' }}>Total Value</span>
          </div>
          <span style={{ fontSize: '32px', fontWeight: 700, color: '#1a1a1a' }}>{formatPrice(totalValue)}</span>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#fce7f3', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp style={{ width: '24px', height: '24px', color: '#db2777' }} />
            </div>
            <span style={{ color: '#6b7280', fontSize: '14px' }}>Avg. Price</span>
          </div>
          <span style={{ fontSize: '32px', fontWeight: 700, color: '#1a1a1a' }}>{formatPrice(avgPrice)}</span>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px' }}>Recent Properties</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontWeight: 500 }}>Name</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontWeight: 500 }}>Address</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontWeight: 500 }}>Price</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontWeight: 500 }}>Year</th>
              </tr>
            </thead>
            <tbody>
              {properties.slice(0, 10).map((property) => (
                <tr key={property.idProperty} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '12px', fontWeight: 500 }}>{property.name}</td>
                  <td style={{ padding: '12px', color: '#6b7280' }}>{property.address}</td>
                  <td style={{ padding: '12px', fontWeight: 600, color: '#1a1a1a' }}>{formatPrice(property.price)}</td>
                  <td style={{ padding: '12px', color: '#6b7280' }}>{property.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
