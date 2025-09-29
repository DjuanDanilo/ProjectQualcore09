function showMessage(msg, color = 'var(--error)') {
  const el = document.getElementById('loginMessage');
  el.textContent = msg;
  el.style.color = color;
}

function setUserProfile(user) {
  localStorage.setItem('qualcore-user', JSON.stringify({
    name: user.displayName || "",
    email: user.email || ""
  }));
}

document.addEventListener('DOMContentLoaded', function () {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTitle = document.getElementById('login-title');
  const showRegister = document.getElementById('showRegister');
  const showLogin = document.getElementById('showLogin');

  showRegister.onclick = function () {
    loginForm.style.display = 'none';
    registerForm.style.display = 'flex';
    showMessage('');
    loginTitle.textContent = 'Cadastre-se na Qualcore';
  };
  showLogin.onclick = function () {
    loginForm.style.display = 'flex';
    registerForm.style.display = 'none';
    showMessage('');
    loginTitle.textContent = 'Entrar na Qualcore';
  };

  loginForm.onsubmit = function (e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    firebase.auth().signInWithEmailAndPassword(email, password)
      .then(({ user }) => {
        setUserProfile(user);
        showMessage('');
        window.location.href = 'index.html';
      })
      .catch((error) => {
        let msg = 'Email ou senha incorretos.';
        if (error.code === 'auth/user-not-found') msg = 'Usuário não encontrado.';
        else if (error.code === 'auth/wrong-password') msg = 'Senha incorreta.';
        showMessage(msg);
      });
  };

  registerForm.onsubmit = function (e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    if (!name || !email || !password) {
      showMessage('Preencha todos os campos.');
      return;
    }
    firebase.auth().createUserWithEmailAndPassword(email, password)
      .then(({ user }) => {
        user.updateProfile({ displayName: name })
          .then(() => {
            setUserProfile({ displayName: name, email: email });
            showMessage('Cadastro realizado com sucesso!', 'var(--success)');
            setTimeout(() => window.location.href = 'index.html', 900);
          });
      })
      .catch((error) => {
        let msg = 'Erro ao cadastrar.';
        if (error.code === 'auth/email-already-in-use') msg = 'Email já cadastrado.';
        else if (error.code === 'auth/weak-password') msg = 'Senha fraca. Use pelo menos 6 caracteres.';
        else if (error.code === 'auth/invalid-email') msg = 'Email inválido.';
        showMessage(msg);
      });
  };

  firebase.auth().onAuthStateChanged(function (user) {
    if (user && window.location.pathname.endsWith('login.html')) {
      setUserProfile(user);
      window.location.href = 'index.html';
    }
  });
});