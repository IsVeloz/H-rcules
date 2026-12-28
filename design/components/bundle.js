/* @ds-bundle: {"format":4,"namespace":"Hercules","components":[{"name":"Button"},{"name":"TextField"},{"name":"SwitchRow"},{"name":"Chip"},{"name":"Badge"},{"name":"Card"},{"name":"ExerciseRow"},{"name":"ProgressBar"},{"name":"Notice"},{"name":"TabBar"},{"name":"StatTile"},{"name":"YesNoQuestion"}]} */
(function () {
  'use strict';
  var React = window.React;
  var h = React.createElement;

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) { if (arguments[i]) { out.push(arguments[i]); } }
    return out.join(' ');
  }

  var ICONS = {
    today: 'M4 10v4M20 10v4M7 7v10M17 7v10M7 12h10',
    progress: 'M4 19h16M6 15l4-4 3 3 5-6',
    messages: 'M5 5h14v10H9l-4 4z',
    profile: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 20c1.5-4 5-5 8-5s6.5 1 8 5',
    info: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8v5M12 16.5v.5',
    shield: 'M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6zM9 12l2 2 4-4',
    check: 'M5 12l5 5 9-10'
  };
  function Icon(props) {
    return h('svg', { 'aria-hidden': 'true', width: props.size || 20, height: props.size || 20, viewBox: '0 0 24 24', fill: 'none', stroke: props.color || 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
      h('path', { d: ICONS[props.name] || ICONS.info }));
  }

  function Button(props) {
    var variant = props.variant || 'primary';
    var className = cx('hx-btn', 'hx-btn--' + variant, props.size === 'lg' && 'hx-btn--lg', props.fullWidth && 'hx-btn--full', props.className);
    var content = [props.icon ? h(Icon, { key: 'i', name: props.icon }) : null, h('span', { key: 't' }, props.children)];
    if (props.href && !props.disabled) {
      return h('a', { className: className, href: props.href }, content);
    }
    return h('button', { type: props.type || 'button', className: className, disabled: props.disabled, onClick: props.onClick }, content);
  }

  function TextField(props) {
    var fieldId = 'hx-field' + React.useId().replace(/:/g, '');
    var msgId = fieldId + '-msg';
    var msg = props.error || props.hint;
    return h('label', { className: cx('hx-field', props.error && 'hx-field--error') },
      props.label,
      h('input', {
        id: fieldId, type: props.type || 'text', value: props.value, defaultValue: props.defaultValue,
        placeholder: props.placeholder, autoComplete: props.autoComplete, onChange: props.onChange,
        'aria-invalid': props.error ? 'true' : undefined, 'aria-describedby': msg ? msgId : undefined
      }),
      msg ? h('span', { id: msgId, className: 'hx-field__msg', role: props.error ? 'alert' : undefined }, msg) : null);
  }

  function SwitchRow(props) {
    var controlled = typeof props.checked === 'boolean';
    var st = React.useState(!!props.defaultChecked);
    var on = controlled ? props.checked : st[0];
    function toggle() {
      if (props.required) { return; }
      if (!controlled) { st[1](!on); }
      if (props.onChange) { props.onChange(!on); }
    }
    return h('div', { className: 'hx-switchrow' },
      h('div', { className: 'hx-switchrow__text' },
        h('div', { className: 'hx-switchrow__title' }, props.title),
        props.description ? h('div', { className: 'hx-switchrow__desc' }, props.description) : null),
      props.required
        ? h(Badge, { tone: 'success' }, props.requiredLabel || 'Requerido')
        : h('button', { type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': props.title, className: 'hx-switch', onClick: toggle },
            h('span', { className: 'hx-switch__track' }, h('span', { className: 'hx-switch__knob' }))));
  }

  function Chip(props) {
    return h('button', {
      type: 'button', 'aria-pressed': props.selected ? 'true' : 'false', onClick: props.onClick,
      className: cx('hx-chip', props.subtitle && 'hx-chip--tall', props.strong && 'hx-chip--strong')
    }, h('span', null, props.children), props.subtitle ? h('span', { className: 'hx-chip__sub' }, props.subtitle) : null);
  }

  function Badge(props) {
    return h('span', { className: cx('hx-badge', 'hx-badge--' + (props.tone || 'neutral')) }, props.children);
  }

  function Card(props) {
    var Tag = props.as || 'section';
    return h(Tag, { className: cx('hx-card', props.tone === 'dark' && 'hx-card--dark', props.className), 'aria-label': props.label }, props.children);
  }

  function ExerciseRow(props) {
    var Tag = props.href ? 'a' : 'div';
    return h(Tag, { className: 'hx-row', href: props.href, style: props.href ? { textDecoration: 'none' } : undefined },
      props.index != null ? h('span', { className: 'hx-row__num', 'aria-hidden': 'true' }, props.index) : null,
      h('div', null, h('div', { className: 'hx-row__name' }, props.name), props.detail ? h('div', { className: 'hx-row__detail' }, props.detail) : null),
      props.tag ? h('span', { className: 'hx-row__tag' }, h(Badge, { tone: 'success' }, props.tag)) : null);
  }

  function ProgressBar(props) {
    var max = props.max || 100;
    var value = Math.max(0, Math.min(max, props.value || 0));
    var pct = Math.round(value / max * 100);
    return h('div', { className: cx('hx-progress', props.tone === 'dark' && 'hx-progress--dark') },
      h('div', { className: 'hx-progress__track', role: 'progressbar', 'aria-label': props.ariaLabel || props.label || 'Avance', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value },
        h('div', { className: 'hx-progress__fill', style: { width: pct + '%' } })),
      props.label ? h('div', { className: 'hx-progress__label' }, props.label) : null);
  }

  function Notice(props) {
    var tone = props.tone || 'warning';
    var icon = tone === 'clinical' ? 'shield' : 'info';
    return h('div', { className: cx('hx-notice', 'hx-notice--' + tone), role: tone === 'danger' ? 'alert' : 'note' },
      h(Icon, { name: icon, size: 18 }),
      h('div', null, props.title ? h('span', { className: 'hx-notice__title' }, props.title) : null, props.children));
  }

  function TabBar(props) {
    return h('nav', { className: 'hx-tabbar', 'aria-label': props.label || 'Navegación principal' },
      (props.items || []).map(function (it) {
        var Tag = it.href ? 'a' : 'button';
        return h(Tag, {
          key: it.label, className: 'hx-tab', href: it.href, type: it.href ? undefined : 'button',
          'aria-current': it.active ? 'page' : undefined, onClick: it.onClick
        }, h(Icon, { name: it.icon, size: 22 }), it.label, it.badge ? h('span', { className: 'hx-tab__dot', 'aria-label': it.badge }) : null);
      }));
  }

  function StatTile(props) {
    return h('div', { className: 'hx-stat' }, h('div', { className: 'hx-stat__value' }, props.value), h('div', { className: 'hx-stat__label' }, props.label));
  }

  function YesNoQuestion(props) {
    var controlled = props.value !== undefined;
    var st = React.useState(props.defaultValue || null);
    var val = controlled ? props.value : st[0];
    function pick(v) { if (!controlled) { st[1](v); } if (props.onChange) { props.onChange(v); } }
    return h('fieldset', { className: 'hx-yn' },
      h('legend', null, props.legend || props.question),
      h('p', { className: 'hx-yn__q' }, props.question),
      h('div', { className: 'hx-yn__opts' },
        h('button', { type: 'button', 'aria-pressed': val === 'si' ? 'true' : 'false', onClick: function () { pick('si'); } }, 'Sí'),
        h('button', { type: 'button', 'aria-pressed': val === 'no' ? 'true' : 'false', onClick: function () { pick('no'); } }, 'No')));
  }

  window.Hercules = {
    Button: Button, TextField: TextField, SwitchRow: SwitchRow, Chip: Chip, Badge: Badge, Card: Card,
    ExerciseRow: ExerciseRow, ProgressBar: ProgressBar, Notice: Notice, TabBar: TabBar, StatTile: StatTile,
    YesNoQuestion: YesNoQuestion, Icon: Icon
  };
})();
