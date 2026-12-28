/*
 * Intérprete de pantallas de Hércules (hx-runtime).
 *
 * Los mockups (*.dc.html) se diseñaron en un lienzo de claude.ai. Cada archivo trae:
 *   - <x-dc>: la plantilla de la pantalla, con <helmet> para lo que va en <head>;
 *   - <script type="text/x-dc">: una clase `Component extends DCLogic` cuyo `renderVals()`
 *     entrega los valores que usa la plantilla.
 * La plantilla usa {{expresión}}, <sc-for list as>, <sc-if value> y <x-import> para
 * componentes de window.Hercules. Este archivo interpreta ese subconjunto con React 18
 * para que las pantallas se abran fuera de claude.ai, con el mismo comportamiento.
 *
 * Se carga desde support.js, antes de que el navegador lea <body>.
 */
(function () {
  'use strict';

  // React debe existir antes de que se ejecute components/bundle.js (que lo lee al cargar).
  document.write(
    '<script src="../../vendor/react.production.min.js"><\/script>' +
      '<script src="../../vendor/react-dom.production.min.js"><\/script>'
  );

  var TABLE_PARENTS = { table: 1, thead: 1, tbody: 1, tfoot: 1, tr: 1, colgroup: 1, select: 1 };
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  var BOOLEAN = { disabled: 1, checked: 1, required: 1, readonly: 1, hidden: 1, multiple: 1, selected: 1, autofocus: 1, open: 1, novalidate: 1 };
  var RENAMED = {
    class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
    minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', colspan: 'colSpan',
    rowspan: 'rowSpan', inputmode: 'inputMode', enterkeyhint: 'enterKeyHint', novalidate: 'noValidate',
    crossorigin: 'crossOrigin', srcset: 'srcSet', datetime: 'dateTime'
  };
  // El analizador HTML pasa los atributos a minúsculas: se recupera el nombre de evento de React.
  var EVENTS = [
    'Click', 'DoubleClick', 'Change', 'Input', 'Submit', 'KeyDown', 'KeyUp', 'Focus', 'Blur',
    'PointerDown', 'PointerMove', 'PointerUp', 'PointerLeave', 'PointerEnter', 'PointerCancel',
    'MouseDown', 'MouseUp', 'MouseEnter', 'MouseLeave', 'TouchStart', 'TouchEnd', 'Wheel', 'Scroll'
  ].reduce(function (map, name) {
    map['on' + name.toLowerCase()] = 'on' + name;
    return map;
  }, {});

  var compiled = Object.create(null);

  function evaluate(expr, scope) {
    var fn = compiled[expr];
    if (!fn) {
      // eslint-disable-next-line no-new-func
      fn = compiled[expr] = new Function('scope', 'with (scope) { return (' + expr + '); }');
    }
    try {
      return fn(scope);
    } catch (error) {
      console.warn('[hx-runtime] No se pudo evaluar {{' + expr + '}}:', error.message);
      return undefined;
    }
  }

  var WHOLE = /^\s*\{\{([\s\S]+?)\}\}\s*$/;
  var PART = /\{\{([\s\S]+?)\}\}/g;

  /** Un valor entero `{{x}}` conserva su tipo; un texto mixto se interpola como cadena. */
  function interpolate(text, scope) {
    var whole = WHOLE.exec(text);
    if (whole) {
      return evaluate(whole[1], scope);
    }
    return text.replace(PART, function (_, expr) {
      var value = evaluate(expr, scope);
      return value === undefined || value === null || value === false ? '' : String(value);
    });
  }

  function camel(name) {
    return name.replace(/-([a-z])/g, function (_, c) {
      return c.toUpperCase();
    });
  }

  function parseStyle(text) {
    var style = {};
    String(text)
      .split(';')
      .forEach(function (rule) {
        var i = rule.indexOf(':');
        if (i < 0) {
          return;
        }
        var key = rule.slice(0, i).trim();
        var value = rule.slice(i + 1).trim();
        if (!key || value === '') {
          return;
        }
        style[key.indexOf('--') === 0 ? key : camel(key)] = value;
      });
    return style;
  }

  function nativeProps(el, scope, key) {
    var props = { key: key };
    for (var i = 0; i < el.attributes.length; i++) {
      var attr = el.attributes[i];
      var name = attr.name;
      if (name.indexOf('hint-') === 0) {
        continue;
      }
      var value = interpolate(attr.value, scope);
      if (value === undefined || value === null) {
        continue;
      }
      if (name === 'style') {
        props.style = typeof value === 'object' ? value : parseStyle(value);
      } else if (EVENTS[name.replace(/-/g, '')]) {
        props[EVENTS[name.replace(/-/g, '')]] = value;
      } else if (name === 'ref') {
        props.ref = value;
      } else if (BOOLEAN[name] && attr.value === '') {
        props[RENAMED[name] || name] = true;
      } else if (name === 'value' && el.localName !== 'option') {
        // Con manejador de cambios el campo es controlado; sin él, se deja editable.
        var controlled = el.hasAttribute('onchange') || el.hasAttribute('oninput') || el.hasAttribute('on-change');
        props[controlled ? 'value' : 'defaultValue'] = value;
      } else if (name === 'checked' && typeof value !== 'string') {
        props.defaultChecked = Boolean(value);
      } else {
        props[RENAMED[name] || name] = value;
      }
    }
    return props;
  }

  function importedProps(el, scope, key) {
    var props = { key: key };
    for (var i = 0; i < el.attributes.length; i++) {
      var attr = el.attributes[i];
      if (attr.name === 'component-from-global-scope' || attr.name.indexOf('hint-') === 0) {
        continue;
      }
      var value = attr.value === '' ? true : interpolate(attr.value, scope);
      if (value !== undefined) {
        props[attr.name === 'class' ? 'className' : camel(attr.name)] = value;
      }
    }
    return props;
  }

  function resolveGlobal(path) {
    return path.split('.').reduce(function (obj, part) {
      return obj ? obj[part] : undefined;
    }, window);
  }

  function child(scope, name, value) {
    var next = Object.create(scope);
    next[name] = value;
    return next;
  }

  function toReact(nodes, scope, prefix, parentTag) {
    var h = window.React.createElement;
    var out = [];
    Array.prototype.forEach.call(nodes, function (node, index) {
      var key = prefix + '.' + index;
      if (node.nodeType === 3) {
        var text = node.nodeValue;
        if (!/\S/.test(text)) {
          if (!TABLE_PARENTS[parentTag] && text.indexOf('\n') < 0) {
            out.push(text);
          } else if (!TABLE_PARENTS[parentTag]) {
            out.push(' ');
          }
          return;
        }
        var value = interpolate(text, scope);
        if (value !== undefined && value !== null && value !== false) {
          out.push(typeof value === 'object' ? value : String(value));
        }
        return;
      }
      if (node.nodeType !== 1) {
        return;
      }
      var tag = node.localName;
      if (tag === 'helmet' || (tag === 'script' && node.type === 'text/x-dc')) {
        return;
      }
      if (tag === 'sc-for') {
        var list = interpolate(node.getAttribute('list') || '', scope) || [];
        var as = node.getAttribute('as') || 'item';
        Array.prototype.forEach.call(list, function (item, i) {
          var inner = child(child(scope, as, item), '$index', i);
          out.push.apply(out, toReact(node.childNodes, inner, key + ':' + i, parentTag));
        });
        return;
      }
      if (tag === 'sc-if') {
        if (interpolate(node.getAttribute('value') || '', scope)) {
          out.push.apply(out, toReact(node.childNodes, scope, key, parentTag));
        }
        return;
      }
      if (tag === 'x-import') {
        var path = node.getAttribute('component-from-global-scope');
        var Imported = resolveGlobal(path);
        if (!Imported) {
          console.warn('[hx-runtime] No existe el componente ' + path);
          return;
        }
        out.push(h.apply(null, [Imported, importedProps(node, scope, key)].concat(toReact(node.childNodes, scope, key, tag))));
        return;
      }
      var props = nativeProps(node, scope, key);
      if (tag === 'textarea') {
        props.defaultValue = node.textContent;
        out.push(h(tag, props));
        return;
      }
      if (VOID[tag]) {
        out.push(h(tag, props));
        return;
      }
      out.push(h.apply(null, [tag, props].concat(toReact(node.childNodes, scope, key, tag))));
    });
    return out;
  }

  function boot() {
    var React = window.React;
    var ReactDOM = window.ReactDOM;
    var root = document.querySelector('x-dc');
    if (!root || !React || !ReactDOM) {
      console.error('[hx-runtime] Falta <x-dc> o React.');
      return;
    }

    var helmet = root.querySelector('helmet');
    if (helmet) {
      Array.prototype.slice.call(helmet.childNodes).forEach(function (node) {
        document.head.appendChild(node);
      });
    }

    var template = document.createElement('div');
    Array.prototype.slice.call(root.childNodes).forEach(function (node) {
      if (node !== helmet) {
        template.appendChild(node);
      }
    });

    function DCLogic(props) {
      React.Component.call(this, props);
    }
    DCLogic.prototype = Object.create(React.Component.prototype);
    DCLogic.prototype.constructor = DCLogic;
    DCLogic.prototype.renderVals = function () {
      return {};
    };
    DCLogic.prototype.render = function () {
      var vals = this.renderVals() || {};
      var children = toReact(template.childNodes, vals, 'r', 'div');
      return React.createElement.apply(null, [React.Fragment, null].concat(children));
    };

    var script = document.querySelector('script[type="text/x-dc"]');
    var Component = DCLogic;
    if (script) {
      // eslint-disable-next-line no-new-func
      Component = new Function('DCLogic', 'React', script.textContent + '\nreturn Component;')(DCLogic, React);
    }

    var mount = document.createElement('div');
    mount.setAttribute('data-hx-root', '');
    root.parentNode.replaceChild(mount, root);
    ReactDOM.createRoot(mount).render(React.createElement(Component));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
