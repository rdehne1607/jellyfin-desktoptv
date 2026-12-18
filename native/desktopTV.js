// Jellyfin Desktop TV uses the server's authenticated home view. Keep the
// original cards, actions, lazy loading, scrollers and localized section names.
(function () {
    const itemSelector = 'button.card, a.homeLibraryButton';
    const toolbarSelector = '.headerTabs .emby-tab-button, .headerTop button.headerButton';
    const visible = element => !element.disabled && element.getClientRects().length > 0;

    function rowItems(row) {
        return Array.from(row.querySelectorAll(itemSelector)).filter(visible);
    }

    function toolbarItems(header) {
        // The tab strip comes after the buttons in the DOM, but sits between
        // the logo and search on screen. Also covers right-to-left layouts.
        return Array.from(header.querySelectorAll(toolbarSelector))
            .filter(visible)
            .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    }

    class DesktopTV {
        constructor(inputManager, globalize) {
            this.inputManager = inputManager;
            this.globalize = globalize;
            this.positions = new WeakMap();
            this.style = document.createElement('style');
            this.style.textContent = window.jmpInfo.tvStyles;
            document.head.append(this.style);

            // Both the keyboard and native input devices use the web client's
            // cancelable command event. Leave all unrelated commands alone.
            this.onCommand = this.onCommand.bind(this);
            this.onFocus = this.onFocus.bind(this);
            this.updateHeader = this.updateHeader.bind(this);
            inputManager.on(document, this.onCommand);
            document.addEventListener('focusin', this.onFocus);
            document.addEventListener('viewshow', this.updateHeader, true);
            this.updateHeader();
        }

        destroy() {
            this.inputManager.off(document, this.onCommand);
            document.removeEventListener('focusin', this.onFocus);
            document.removeEventListener('viewshow', this.updateHeader, true);
            this.settings?.remove();
            this.style.remove();
        }

        updateHeader() {
            const user = document.querySelector('.skinHeader .headerUserButton');
            if (!user || this.settings?.isConnected) return;

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'headerButton headerButtonRight paper-icon-button-light desktopTVSettings';
            button.title = this.globalize?.translate('ClientSettings') || 'Client Settings';
            button.setAttribute('aria-label', button.title);
            const icon = document.createElement('span');
            icon.className = 'material-icons settings';
            icon.setAttribute('aria-hidden', 'true');
            button.append(icon);
            button.addEventListener('click', () => window.NativeShell.openClientSettings());
            user.before(button);
            this.settings = button;
        }

        onFocus(event) {
            const card = event.target;
            if (!card.matches(itemSelector)) return;
            const row = card.closest('#indexPage .itemsContainer');
            if (row) {
                // The same container may be refreshed after an item is played.
                this.positions.set(row, {
                    id: card.dataset.id || card.href,
                    index: rowItems(row).indexOf(card)
                });
            }
        }

        rememberedCard(row) {
            const cards = rowItems(row);
            const last = this.positions.get(row);
            if (!last) return cards[0];
            return cards.find(card => (card.dataset.id || card.href) === last.id)
                || cards[Math.min(last.index, cards.length - 1)];
        }

        onCommand(event) {
            if (event.defaultPrevented || !document.documentElement.classList.contains('layout-tv')) return;
            const command = event.detail.command;
            const target = event.target;
            if (!(target instanceof Element)) return;

            if (command === 'back' && target.closest('.desktopTVDialog')) {
                target.closest('.desktopTVDialog').querySelector('.formDialogFooterItem').click();
                event.preventDefault();
                return;
            }

            if (!['left', 'right', 'up', 'down', 'back'].includes(command)) return;
            const header = document.querySelector('.skinHeader.noHomeButtonHeader');
            const page = document.querySelector('#indexPage:not(.hide)');
            if (!header || !page || !visible(page) || document.querySelector('.dialog.opened, dialog[open]')) return;

            const inToolbar = header.contains(target) && target.matches(toolbarSelector);
            const row = target.closest('.itemsContainer');
            if (!inToolbar && !(row && page.contains(row) && target.matches(itemSelector))) return;

            let next;
            if (command === 'left' || command === 'right') {
                const items = inToolbar ? toolbarItems(header) : rowItems(row);
                const rtl = !inToolbar && getComputedStyle(row).direction === 'rtl';
                const delta = (command === 'right') !== rtl ? 1 : -1;
                next = items[items.indexOf(target) + delta];
            } else {
                const rows = Array.from(page.querySelectorAll('.tabContent.is-active .itemsContainer'))
                    .filter(container => visible(container) && rowItems(container).length);
                if (!rows.length || (!inToolbar && !rows.includes(row))) return;

                if (command === 'back') {
                    // First return to the beginning of Home. A second Back is
                    // handled by Jellyfin's normal history / exit behavior.
                    next = rowItems(rows[0])[0];
                    if (next === target) return;
                } else if (command === 'up' && row === rows[0]) {
                    const search = header.querySelector('.headerSearchButton');
                    next = search && visible(search) ? search : toolbarItems(header)[0];
                } else {
                    const index = inToolbar ? -1 : rows.indexOf(row);
                    const destination = rows[index + (command === 'up' ? -1 : 1)];
                    if (destination) next = this.rememberedCard(destination);
                }
            }

            // At an edge stay in the shelf instead of jumping diagonally.
            event.preventDefault();
            next?.focus();
        }
    }

    window.DesktopTV = DesktopTV;
})();
