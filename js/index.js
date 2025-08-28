// JavaScript pour la génération de mot de passe
const generateButton = document.getElementById('generate');
const passwordDisplay = document.getElementById('password-display');
const lengthInput = document.getElementById('length');
const uppercaseCheckbox = document.getElementById('uppercase');
const lowercaseCheckbox = document.getElementById('lowercase');
const numbersCheckbox = document.getElementById('numbers');
const symbolsCheckbox = document.getElementById('symbols');
const excludeAmbiguousCheckbox = document.getElementById('exclude-ambiguous');
const strengthBar = document.getElementById('strength-bar');
const strengthText = document.getElementById('strength-text');

// Jeux de caractères
let uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
let numberChars = '0123456789';
let symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// Caractères ambigus à exclure si l'option est cochée
const ambiguousChars = ['l', '1', 'I', 'o', '0', 'O'];

generateButton.addEventListener('click', generatePassword);
passwordDisplay.addEventListener('click', copyToClipboard);

function generatePassword() {
    let length = parseInt(lengthInput.value);
    if (length < 8 || length > 64) {
        alert('La longueur doit être entre 8 et 64.');
        return;
    }

    let includeUpper = uppercaseCheckbox.checked;
    let includeLower = lowercaseCheckbox.checked;
    let includeNumbers = numbersCheckbox.checked;
    let includeSymbols = symbolsCheckbox.checked;
    let excludeAmbiguous = excludeAmbiguousCheckbox.checked;

    if (!includeUpper && !includeLower && !includeNumbers && !includeSymbols) {
        alert('Sélectionnez au moins une catégorie.');
        return;
    }

    // Filtrer les caractères ambigus si nécessaire
    if (excludeAmbiguous) {
        uppercaseChars = uppercaseChars.split('').filter(c => !ambiguousChars.includes(c)).join('');
        lowercaseChars = lowercaseChars.split('').filter(c => !ambiguousChars.includes(c)).join('');
        numberChars = numberChars.split('').filter(c => !ambiguousChars.includes(c)).join('');
    } else {
        // Réinitialiser si non exclu
        uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
        numberChars = '0123456789';
    }

    // Construire le pool de caractères
    let charPool = '';
    if (includeUpper) charPool += uppercaseChars;
    if (includeLower) charPool += lowercaseChars;
    if (includeNumbers) charPool += numberChars;
    if (includeSymbols) charPool += symbolChars;

    // Garantir au moins un caractère de chaque catégorie cochée
    let password = '';
    if (includeUpper) password += getRandomChar(uppercaseChars);
    if (includeLower) password += getRandomChar(lowercaseChars);
    if (includeNumbers) password += getRandomChar(numberChars);
    if (includeSymbols) password += getRandomChar(symbolChars);

    // Remplir le reste avec des caractères aléatoires du pool
    for (let i = password.length; i < length; i++) {
        password += getRandomChar(charPool);
    }

    // Mélanger le mot de passe pour plus de sécurité
    password = shuffleString(password);

    passwordDisplay.textContent = password;
    updateStrength(length, [includeUpper, includeLower, includeNumbers, includeSymbols].filter(Boolean).length);
}

function getRandomChar(chars) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const index = array[0] % chars.length;
    return chars[index];
}

function shuffleString(str) {
    let array = str.split('');
    for (let i = array.length - 1; i > 0; i--) {
        const arrayIndex = new Uint32Array(1);
        crypto.getRandomValues(arrayIndex);
        const j = arrayIndex[0] % (i + 1);
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array.join('');
}

function updateStrength(length, categories) {
    let strength = 0;
    if (length >= 8) strength += 1;
    if (length >= 12) strength += 1;
    if (length >= 16) strength += 1;
    strength += categories;

    let className = '';
    let text = '';
    let width = 0;

    if (strength <= 2) {
        className = 'weak';
        text = 'Faible';
        width = 25;
    } else if (strength <= 4) {
        className = 'medium';
        text = 'Moyen';
        width = 50;
    } else if (strength <= 6) {
        className = 'strong';
        text = 'Fort';
        width = 75;
    } else {
        className = 'very-strong';
        text = 'Très fort';
        width = 100;
    }

    strengthBar.className = className;
    strengthBar.style.width = `${width}%`;
    strengthText.textContent = `Robustesse : ${text}`;
}

function copyToClipboard() {
    const text = passwordDisplay.textContent;
    if (text && text !== 'Cliquez pour copier') {
        navigator.clipboard.writeText(text).then(() => {
            showAlert('Mot de passe copié !', 'green');
        }).catch(err => {
            showAlert('Erreur lors de la copie : ' + err, 'red');
        });
    }
}

// Nouvelle fonction pour afficher les alertes
function showAlert(message, color) {
    // Supprimer toute alerte précédente
    const existingAlert = document.querySelector('.alert-message');
    if (existingAlert) existingAlert.remove();

    // Créer un nouvel élément d'alerte
    const alert = document.createElement('div');
    alert.className = 'alert-message';
    alert.textContent = message;
    alert.style.color = color;
    alert.style.marginTop = '10px';
    alert.style.fontSize = '14px';
    alert.style.textAlign = 'center';

    // Ajouter l'alerte au conteneur
    const container = document.querySelector('.container');
    container.appendChild(alert);

    // Supprimer l'alerte après 3 secondes
    setTimeout(() => {
        alert.remove();
    }, 3000);
}