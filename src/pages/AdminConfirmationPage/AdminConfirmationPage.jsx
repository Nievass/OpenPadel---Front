import React, { useState, useEffect } from 'react';
import AppLayout from '../../templates/AppLayout';
import CourtReservationList from '../../components/organisms/CourtReservationList/CourtReservationList';
import styles from './AdminConfirmationPage.module.scss';

const AdminConfirmationPage = () => {
  const [courtsData, setCourtsData] = useState([]);
  const [clubData, setClubData] = useState({
    nombre: "Cargando club...",
    logoUrl: ""
  });
  const [isLoading, setIsLoading] = useState(true);

  const groupReservationsByCourt = (flatList) => {
    const groups = {};
    flatList.forEach((res) => {
      if (!groups[res.courtId]) {
        groups[res.courtId] = {
          courtId: res.courtId,
          courtName: res.courtName, 
          reservations: []
        };
      }
      groups[res.courtId].reservations.push(res);
    });
    return Object.values(groups);
  };

  const fetchDashboardData = async () => {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const fetchReservasUrl = `${API_BASE}/api/reservas/admin`;
      const responseReservas = await fetch(fetchReservasUrl, { headers });

      if (responseReservas.ok) {
        const dataReservas = await responseReservas.json();
        setCourtsData(groupReservationsByCourt(dataReservas));
      }

      const fetchProfileUrl = `${API_BASE}/users/profile`;
      const responseProfile = await fetch(fetchProfileUrl, { headers });

      if (responseProfile.ok) {
        const dataProfile = await responseProfile.json();
        
        if (dataProfile.club) {
          let finalLogoUrl = '';
          const dbImage = dataProfile.club.imagen_url;

          if (dbImage) {
            if (dbImage.startsWith('http')) {
              finalLogoUrl = dbImage;
            } else {
              // 1. Limpiamos la URL base por si tiene "/api" al final
              const baseUrl = API_BASE.replace(/\/api.*$/, '');
              
              // 2. Extraemos SOLAMENTE el nombre de la foto (mercedes.jpg)
              const fileName = dbImage.split('/').pop().split('\\').pop();
              
              // 3. Forzamos la estructura exacta que funciona en el módulo clientes
              finalLogoUrl = `${baseUrl}/uploads/clubes/${fileName}`;
            }
          } else {
            finalLogoUrl = `https://ui-avatars.com/api/?name=${dataProfile.club.nombre.replace(/\s/g, '+')}&background=10b981&color=fff&size=150`;
          }

          console.log("🔗 URL de la foto generada por el frontend:", finalLogoUrl);

          setClubData({
            nombre: dataProfile.club.nombre,
            logoUrl: finalLogoUrl
          });
        } else {
          setClubData({
            nombre: "Usuario sin club",
            logoUrl: 'https://ui-avatars.com/api/?name=Sin+Club&background=333&color=fff&size=150'
          });
        }
      }

      setIsLoading(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false); 
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleProcessReservation = async (courtId, reservationId, action) => {
    const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000') + '/api/reservas/admin'; 
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
    
    try {
      if (action === 'confirmar') {
        await fetch(`${API_URL}/${reservationId}/confirmar`, { method: 'PUT', headers });
      } else if (action === 'rechazar' || action === 'cancelar') {
        await fetch(`${API_URL}/${reservationId}/rechazar`, { method: 'PUT', headers });
      }
      fetchDashboardData();
    } catch (error) {
      console.error(error);
      alert("Hubo un error al intentar actualizar la reserva.");
    }
  };

  return (
    <AppLayout title="Panel de Administración">
      <div className={styles.pageContainer}>
        
        {clubData && (
          <aside className={styles.clubSidebar}>
            <img 
              src={clubData.logoUrl} 
              alt={clubData.nombre} 
              className={styles.clubLogo} 
              onError={(e) => { 
                console.error("❌ Error al cargar la imagen. El navegador intentó buscar en:", e.target.src);
                e.target.onerror = null; 
                e.target.src = `https://ui-avatars.com/api/?name=${clubData.nombre.replace(/\s/g, '+')}&background=10b981&color=fff&size=150`; 
              }}
            />
            <h2 className={styles.clubName}>{clubData.nombre}</h2>
          </aside>
        )}

        <div className={styles.adminPanel}>
          <h1 className={styles.panelTitle}>Confirmar Reservas</h1>
          
          {isLoading ? (
            <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
              Cargando reservas...
            </p>
          ) : (
            <div className={styles.listsContainer}>
              {courtsData.length > 0 ? (
                courtsData.map((court) => (
                  <CourtReservationList
                    key={court.courtId}
                    courtId={court.courtId}
                    courtName={court.courtName}
                    reservations={court.reservations}
                    onProcess={handleProcessReservation}
                  />
                ))
              ) : (
                <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                  No hay reservas pendientes por el momento.
                </p>
              )}
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
};

export default AdminConfirmationPage;