import { useState, useEffect, useRef } from "react";
import HeaderPerfil from "../../components/molecules/HeaderPerfil/HeaderPerfil";
import "./ProfilePage.scss";

const API_URL = import.meta.env.VITE_API_URL;

const ProfilePage = () => {
  const [photoFile, setPhotoFile] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("*******");
  const [telefono, setTelefono] = useState("");
  const [dni, setDni] = useState("");
  const [genero, setGenero] = useState("");
  const [categoria, setCategoria] = useState("");
  const [rol, setRol] = useState("");

  const [tempNombre, setTempNombre] = useState("");
  const [tempApellido, setTempApellido] = useState("");
  const [tempEmail, setTempEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState(""); 
  const [tempTelefono, setTempTelefono] = useState("");
  const [tempCategoria, setTempCategoria] = useState("");

  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);
  const [editingCategory, setEditingCategory] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const nameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const phoneRef = useRef();
  const categoryRef = useRef();

  const categoriasMasculino = [
    "7ma caballero", "6ta caballero", "5ta caballero",
    "4ta caballero", "3ra caballero", "2da caballero", "1ra caballero"
  ];

  const categoriasFemenino = [
    "7ma dama", "6ta dama", "5ta dama",
    "4ta dama", "3ra dama", "2da dama", "1ra dama"
  ];

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch(`${API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        setNombre(data.nombre || "");
        setApellido(data.apellido || "");
        setEmail(data.email || "");
        setTelefono(data.telefono || "");
        setDni(data.dni || "");
        setCategoria(data.categoria || "");
        setRol(data.rol || "");

        const categoriaString = data.categoria || "";
        const gen = categoriaString.toLowerCase().includes("dama") ? "femenino" : "masculino";
        setGenero(gen);

        if (data.foto_url && data.foto_url !== "null" && data.foto_url.trim() !== "") {
          setPhotoUrl(`${API_URL.replace("/api", "")}/uploads/${data.foto_url}`);
        } else {
          setPhotoUrl(null);
        }
      } catch (error) {
        console.error(error);
      }
    };

    load();
  }, []);

  const updateProfile = async (changes) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let bodyToSend;

    if (changes.foto) {
      bodyToSend = new FormData();
      Object.keys(changes).forEach((key) =>
        bodyToSend.append(key, changes[key])
      );
    } else {
      bodyToSend = JSON.stringify(changes);
    }

    await fetch(`${API_URL}/users/profile`, {
      method: "PUT",
      headers: changes.foto
        ? { Authorization: `Bearer ${token}` }
        : {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
      body: bodyToSend,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPhotoFile(file);
    setPhotoUrl(URL.createObjectURL(file));

    updateProfile({ foto: file });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (editingName && nameRef.current && !nameRef.current.contains(e.target)) {
        setTempNombre(nombre);
        setTempApellido(apellido);
        setEditingName(false);
      }

      if (editingEmail && emailRef.current && !emailRef.current.contains(e.target)) {
        setTempEmail(email);
        setEditingEmail(false);
      }

      if (editingPassword && passwordRef.current && !passwordRef.current.contains(e.target)) {
        setCurrentPassword("");
        setNewPassword("");
        setRepeatPassword("");
        setEditingPassword(false);
      }

      if (editingPhone && phoneRef.current && !phoneRef.current.contains(e.target)) {
        setTempTelefono(telefono);
        setEditingPhone(false);
      }

      if (editingCategory && categoryRef.current && !categoryRef.current.contains(e.target)) {
        setTempCategoria(categoria);
        setEditingCategory(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  });

  return (
    <>
      <HeaderPerfil />

      <div className="profile-container">
        <div className="profile-header-inline">
          <div className="photo-block-wrapper">
            <label className="photo-wrapper">
              {photoUrl ? (
                <img 
                  src={photoUrl} 
                  alt="Perfil" 
                  className="profile-photo"
                  onError={() => setPhotoUrl(null)} 
                />
              ) : (
                <div className="no-photo-placeholder">
                  <span>Sin foto</span>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleImageChange} /> 
            </label>
            
            {photoUrl && (
              <button 
                type="button" 
                className="btn-delete-photo"
                onClick={() => {
                  if(window.confirm("¿Estás seguro de que querés eliminar tu foto de perfil?")) {
                    setPhotoFile(null);
                    setPhotoUrl(null);
                    updateProfile({ removeFoto: true });
                  }
                }}
              >
                Eliminar foto
              </button>
            )}
          </div>

          <div className="profile-name" ref={nameRef}>
            {editingName ? (
              <div className="edit-name-inline-wrapper">
                <input 
                  className="input-edit-name" 
                  value={tempNombre} 
                  onChange={(e) => setTempNombre(e.target.value)}
                  placeholder="Nombre" 
                  autoFocus 
                /> 
                <input 
                  className="input-edit-name" 
                  value={tempApellido} 
                  onChange={(e) => setTempApellido(e.target.value)} 
                  placeholder="Apellido" 
                />
                <button 
                  className="btn-save-name" 
                  onClick={() => { 
                    setNombre(tempNombre); 
                    setApellido(tempApellido); 
                    updateProfile({ nombre: tempNombre, apellido: tempApellido }); 
                    setEditingName(false); 
                  }}
                > 
                  Guardar 
                </button>
              </div>
            ) : (
              <>
                <span>{nombre} {apellido}</span>
                <span 
                  className="edit-icon-name"
                  onClick={() => { 
                    setTempNombre(nombre);
                    setTempApellido(apellido);
                    setEditingName(true); 
                  }} 
                > 
                  ✏️ 
                </span>
              </>
            )}
          </div> 
        </div>

        <h2 className="section-title">DATOS</h2>

        <div className="profile-field">
          <label>Correo</label>
          <div className="input-display">
            <input
              className="input-disabled"
              value={email}
              disabled
            />
            <span className="edit-icon-placeholder"></span>
          </div>
        </div>

        <div className="profile-field" ref={passwordRef}>
          <label>Contraseña</label>

          {editingPassword ? (
            <div className="password-edit-wrapper">
              <input
                className="input-edit"
                type="password"
                placeholder="Contraseña actual"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />

              <input
                className="input-edit"
                type="password"
                placeholder="Nueva contraseña"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <input
                className="input-edit"
                type="password"
                placeholder="Repetir nueva contraseña"
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
              />

              <button
                className="btn-save"
                onClick={async () => {
                  if (!currentPassword) {
                    alert("Ingrese su contraseña actual");
                    return;
                  }
                  if (!newPassword) {
                    alert("Ingrese una nueva contraseña");
                    return;
                  }
                  if (newPassword !== repeatPassword) {
                    alert("Las nuevas contraseñas no coinciden");
                    return;
                  }
                  if (currentPassword === newPassword) {
                    alert("La nueva contraseña no puede ser igual a la actual");
                    return;
                  }

                  const token = localStorage.getItem("token");
                  const res = await fetch(
                    `${API_URL}/users/change-password`,
                    {
                      method: "PUT",
                      headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        currentPassword,
                        newPassword,
                      }),
                    }
                  );

                  const data = await res.json();

                  if (!res.ok) {
                    alert(data.message);
                    return;
                  }

                  alert("Contraseña actualizada");
                  setCurrentPassword("");
                  setNewPassword("");
                  setRepeatPassword("");
                  setEditingPassword(false);
                }}
              >
                Guardar
              </button>
            </div>
          ) : (
            <div className="input-display">
              <input
                className="input-disabled"
                type="password"
                value="********"
                disabled
              />
              <span
                className="edit-icon"
                onClick={() => setEditingPassword(true)}
              >
                ✏️
              </span>
            </div>
          )}
        </div>

        <div className="profile-field" ref={phoneRef}>
          <label>Teléfono</label>
          {editingPhone ? (
            <div className="edit-wrapper">
              <input
                className="input-edit"
                value={tempTelefono}
                onChange={(e) => setTempTelefono(e.target.value)}
                autoFocus
              />

              <button
                className="btn-save"
                onClick={() => {
                  const telefonoLimpio = tempTelefono.trim();

                  if (!/^\d+$/.test(telefonoLimpio)) {
                    alert("El teléfono solo puede contener números");
                    return;
                  }

                  if (telefonoLimpio.length < 10 || telefonoLimpio.length > 11) {
                    alert("El teléfono debe tener entre 10 y 11 dígitos");
                    return;
                  }

                  setTelefono(telefonoLimpio);
                  updateProfile({ telefono: telefonoLimpio });
                  setEditingPhone(false);
                }}
              >
                Guardar
              </button>
            </div>
          ) : (
            <div className="input-display">
              <input className="input-disabled" value={telefono} disabled />
              <span
                className="edit-icon"
                onClick={() => {
                  setTempTelefono(telefono);
                  setEditingPhone(true);
                }}
              >
                ✏️
              </span>
            </div>
          )}
        </div>

        <div className="profile-field">
          <label>DNI</label>
          <div className="input-display">
            <input className="input-disabled" value={dni} disabled />
            <span className="edit-icon-placeholder"></span>
          </div>
        </div>

        {rol !== 'admin' && (
          <div className="profile-field" ref={categoryRef}>
            <label>Categoría</label>

            {editingCategory ? (
              <div className="edit-wrapper">
                <select
                  className="select-custom"
                  value={tempCategoria}
                  onChange={(e) => setTempCategoria(e.target.value)}
                  autoFocus
                >
                  {(genero === "masculino"
                    ? categoriasMasculino
                    : categoriasFemenino
                  ).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <button
                  className="btn-save"
                  onClick={() => {
                    setCategoria(tempCategoria);
                    updateProfile({ categoria: tempCategoria });
                    setEditingCategory(false);
                  }}
                >
                  Guardar
                </button>
              </div>
            ) : (
              <div className="input-display">
                <input className="input-disabled" value={categoria} disabled />
                <span className="edit-icon" onClick={() => setEditingCategory(true)}>✏️</span>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default ProfilePage;