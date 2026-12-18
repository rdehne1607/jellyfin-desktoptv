// Optional server-address keyboard for remotes and gamepads. A physical
// keyboard can still edit the address normally, including moving the caret.
(function () {
    if (window.jmpInfo?.mode !== 'tv') return;

    const toggle = document.getElementById('keyboard-toggle');
    const keyboard = document.getElementById('keyboard');
    const address = document.getElementById('address');
    const connect = document.getElementById('connect-button');
    const keys = Array.from('1234567890qwertyuiopasdfghjkl:zxcvbnm-./_~%?&=+@');
    keys.push('⇧', '⌫');
    let upperCase = false;
    toggle.hidden = false;

    function showKeyboard(open) {
        keyboard.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        (open ? keyboard.firstElementChild : address).focus();
    }

    toggle.addEventListener('click', () => showKeyboard(keyboard.hidden));
    for (const key of keys) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = key;
        button.addEventListener('click', () => {
            if (key === '⇧') {
                upperCase = !upperCase;
                for (const item of keyboard.children) {
                    item.textContent = upperCase ? item.textContent.toUpperCase() : item.textContent.toLowerCase();
                }
                button.setAttribute('aria-pressed', String(upperCase));
                return;
            }
            const end = address.selectionEnd;
            let start = address.selectionStart;
            if (key === '⌫' && start === end) start = Math.max(0, start - 1);
            address.setRangeText(key === '⌫' ? '' : button.textContent, start, end, 'end');
            address.scrollLeft = address.scrollWidth;
            address.dispatchEvent(new Event('input', { bubbles: true }));
        });
        keyboard.append(button);
    }

    function navigate(command) {
        if (window.navigateDiscovery(command)) return;
        const active = document.activeElement;
        if (address.disabled) {
            if (['back', 'select', 'enter'].includes(command)) connect.click();
            return;
        }

        const index = Array.prototype.indexOf.call(keyboard.children, active);
        if (command === 'back' && !keyboard.hidden) {
            showKeyboard(false);
        } else if (command === 'enter' || command === 'select') {
            if (active === address) {
                showKeyboard(true);
            } else {
                active.click();
            }
        } else if (index >= 0) {
            if (command === 'up' && index < 10) return toggle.focus();
            if (command === 'down' && index >= keys.length - 10) return connect.focus();
            if (command === 'left' && index % 10 === 0) return;
            if (command === 'right' && index % 10 === 9) return;
            const delta = { left: -1, right: 1, up: -10, down: 10 }[command];
            keyboard.children[index + delta]?.focus();
        } else if (command === 'up' && active === connect) {
            (keyboard.hidden ? address : keyboard.lastElementChild).focus();
        } else if (command === 'down' && active !== connect) {
            if (!keyboard.hidden) keyboard.firstElementChild.focus();
            else if (connect.disabled) showKeyboard(true);
            else connect.focus();
        } else if (command === 'left' && active === toggle) {
            address.focus();
        } else if (command === 'right' && active === address) {
            toggle.focus();
        }
    }

    document.addEventListener('keydown', event => {
        if (event.altKey || event.metaKey || event.ctrlKey || address.disabled) return;
        const command = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'back' }[event.key];
        if (!command) return;
        if (event.target === address && ['left', 'right'].includes(command)) return;
        event.preventDefault();
        navigate(command);
    });
    window.apiPromise.then(api => api.input.hostInput.connect(actions => actions.forEach(navigate)));
})();
