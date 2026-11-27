const loginForm = document.getElementById("loginForm");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const confirmGroup = document.getElementById("confirmGroup");
const submitAuthBtn = document.getElementById("submitAuthBtn");

const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const confirmPasswordInput = document.getElementById("confirmPasswordInput");

const userError = document.getElementById("userError");
const passError = document.getElementById("passError");
const confirmError = document.getElementById("confirmError");
const formAlert = document.getElementById("formAlert");

let authMode = "login"; // "login" | "register"

function getUsersStore() {
  try {
    return JSON.parse(localStorage.getItem("praxis_users")) || {};
  } catch (err) {
    return {};
  }
}

function saveUsersStore(store) {
  localStorage.setItem("praxis_users", JSON.stringify(store));
}

function clearErrors() {
  userError.textContent = "";
  passError.textContent = "";
  confirmError.textContent = "";
  usernameInput.classList.remove("input-error");
  passwordInput.classList.remove("input-error");
  confirmPasswordInput.classList.remove("input-error");
  formAlert.textContent = "";
  formAlert.className = "alert-box hidden";
}

function showAlert(message, type = "error") {
  formAlert.textContent = message;
  formAlert.className = `alert-box ${type === "success" ? "alert-success" : "alert-error"}`;
}

function setFieldError(inputEl, errorEl, msg) {
  inputEl.classList.add("input-error");
  errorEl.textContent = msg;
}

function switchMode(mode) {
  authMode = mode;
  clearErrors();
  loginForm.reset();

  if (mode === "login") {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    confirmGroup.classList.add("hidden");
    submitAuthBtn.textContent = "Entrar a PRAXIS";
  } else {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    confirmGroup.classList.remove("hidden");
    submitAuthBtn.textContent = "Crear Cuenta y Entrar";
  }
}

tabLogin.addEventListener("click", () => switchMode("login"));
tabRegister.addEventListener("click", () => switchMode("register"));

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  let hasError = false;

  // Validaciones de usuario
  if (!username) {
    setFieldError(usernameInput, userError, "El nombre de usuario es obligatorio.");
    hasError = true;
  } else if (username.length < 3) {
    setFieldError(usernameInput, userError, "Debe tener al menos 3 caracteres.");
    hasError = true;
  } else if (/\s/.test(username)) {
    setFieldError(usernameInput, userError, "No uses espacios en el usuario (usa guion bajo _).");
    hasError = true;
  }

  // Validaciones de contraseña
  if (!password) {
    setFieldError(passwordInput, passError, "La contraseña es obligatoria.");
    hasError = true;
  } else if (password.length < 4) {
    setFieldError(passwordInput, passError, "La contraseña debe tener al menos 4 caracteres.");
    hasError = true;
  }

  // Validación extra en modo registro
  if (authMode === "register") {
    if (!confirmPassword) {
      setFieldError(confirmPasswordInput, confirmError, "Confirma tu contraseña.");
      hasError = true;
    } else if (password !== confirmPassword) {
      setFieldError(confirmPasswordInput, confirmError, "Las contraseñas no coinciden.");
      hasError = true;
    }
  }

  if (hasError) {
    showAlert("Revisa los campos marcados antes de continuar.", "error");
    return;
  }

  const store = getUsersStore();

  if (authMode === "login") {
    if (!store[username]) {
      setFieldError(usernameInput, userError, "Este usuario no existe.");
      showAlert("Usuario no registrado. Cambia a 'Crear Cuenta' para registrarte.", "error");
      return;
    }

    if (store[username].password !== password) {
      setFieldError(passwordInput, passError, "Contraseña incorrecta.");
      showAlert("Credenciales inválidas. Verifica tu contraseña e inténtalo de nuevo.", "error");
      return;
    }

    localStorage.setItem("praxis_active_user", username);
    showAlert(`¡Bienvenido de nuevo, ${username}! Cargando PRAXIS...`, "success");

    setTimeout(() => {
      window.location.href = "praxis.html";
    }, 650);
  } else {
    if (store[username]) {
      setFieldError(usernameInput, userError, "Ese nombre de usuario ya está en uso.");
      showAlert("Ya existe una cuenta con ese usuario. Prueba con otro o inicia sesión.", "error");
      return;
    }

    store[username] = {
      password,
      completed: []
    };
    saveUsersStore(store);
    localStorage.setItem("praxis_active_user", username);

    showAlert(`Cuenta creada para ${username}. Redirigiendo a PRAXIS...`, "success");

    setTimeout(() => {
      window.location.href = "praxis.html";
    }, 750);
  }
});