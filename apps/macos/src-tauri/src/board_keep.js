// Added to a board's pages while the user searches there: on a job page, a bar that keeps the offer in Apply.
// Reads only the offer on screen, never a list of results. The value of this script is the offer the user
// asked to keep since the last call, or null. `{{BOARD}}` is filled in by board_offers.rs.
(function () {
  var BOARD = '{{BOARD}}';
  var ID = 'apply-keep-offer';
  var WAIT_MS = 25000;
  if (window.top !== window || !document.body) return null;
  var fr = /^fr/i.test(document.documentElement.lang || navigator.language);
  var copy = fr
    ? { keep: 'Garder dans Apply', saving: 'Enregistrement…', saved: 'Gardée dans Apply', failed: 'Échec. Réessayer', back: 'Retour', title: 'Poste', company: 'Entreprise' }
    : { keep: 'Keep in Apply', saving: 'Saving…', saved: 'Kept in Apply', failed: 'Failed. Try again', back: 'Back', title: 'Job title', company: 'Company' };

  function clean(value) {
    return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  }

  /** Key of the job page on screen, null on any other page. */
  function jobKey() {
    var path = location.pathname;
    var match;
    if (BOARD === 'linkedin') {
      match = /\/jobs\/view\/(?:[^/]*-)?(\d+)/.exec(path);
      if (match) return match[1];
      var current = new URLSearchParams(location.search).get('currentJobId');
      return /^\/jobs\//.test(path) && /^\d+$/.test(current || '') ? current : null;
    }
    if (BOARD === 'wttj') match = /\/companies\/[^/]+\/jobs\/[^/]+/.exec(path);
    if (BOARD === 'hellowork') match = /\/emplois\/\d+\.html/.exec(path);
    if (BOARD === 'jobsthatmakesense') match = /\/s\//.test(path) ? null : /\/jobs\/[^/]+/.exec(path);
    return match ? match[0] : null;
  }

  function visible(el) {
    return el.getClientRects().length > 0;
  }

  function firstText(selector, after) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      var follows = !after || after.compareDocumentPosition(nodes[i]) & Node.DOCUMENT_POSITION_FOLLOWING;
      if (follows && visible(nodes[i]) && clean(nodes[i].innerText)) return { el: nodes[i], text: clean(nodes[i].innerText) };
    }
    return null;
  }

  /** The page's own job data (schema.org JobPosting), when there is exactly one. */
  function jobPosting() {
    var found = [];
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(walk);
      if ([].concat(node['@type']).indexOf('JobPosting') >= 0) found.push(node);
      walk(node['@graph']);
    }
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
      try {
        walk(JSON.parse(script.textContent));
      } catch (e) {
        // Not valid JSON: the page's visible text is used instead.
      }
    });
    return found.length === 1 ? found[0] : null;
  }

  function plainText(html) {
    var marked = String(html || '').replace(/<\/(p|li|div|h\d|ul|ol)>|<br\s*\/?>/gi, '$&\n');
    var text;
    try {
      text = new DOMParser().parseFromString(marked, 'text/html').body.textContent;
    } catch (e) {
      // Some pages forbid parsing HTML from a script (Trusted Types).
      text = marked.replace(/<[^>]*>/g, '');
    }
    return text.replace(/[ \t\u00a0]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
  }

  function decode(value) {
    return clean(plainText(value));
  }

  function place(job) {
    var first = [].concat(job.jobLocation || [])[0];
    var address = first && first.address;
    var city = clean(typeof address === 'string' ? address : address && (address.addressLocality || address.addressRegion));
    var remote = job.jobLocationType === 'TELECOMMUTE';
    return remote ? (city ? city + ' (remote)' : 'Remote') : city;
  }

  function salary(job) {
    var base = job.baseSalary;
    var value = base && base.value;
    if (!value || base.currency !== 'EUR' || value.unitText !== 'YEAR') return '';
    var k = [value.minValue || value.value, value.maxValue]
      .map(function (n) { return Math.round(Number(n) / 1000); })
      .filter(function (n) { return n >= 10 && n < 1000; });
    return k.map(function (n) { return n + 'K'; }).join(' à ');
  }

  // FULL_TIME says nothing about the kind of French contract, so it is left out.
  var CONTRACTS = { INTERN: 'Stage', TEMPORARY: 'CDD' };

  function readOffer(key) {
    var job = jobPosting();
    var heading = firstText('h1');
    // Boards change page without reloading: the job data must be the one of the offer on screen.
    if (job && heading) {
      var a = decode(job.title).toLowerCase();
      var b = heading.text.toLowerCase();
      if (!a || (a.indexOf(b) < 0 && b.indexOf(a) < 0)) job = null;
    }
    if (job) {
      var org = job.hiringOrganization;
      return {
        title: decode(job.title),
        company: decode(typeof org === 'string' ? org : org && org.name),
        location: decode(place(job)),
        contract: CONTRACTS[[].concat(job.employmentType || [])[0]] || '',
        salary: salary(job),
        description: plainText(job.description),
        postedAt: clean(job.datePosted),
      };
    }
    var title = heading;
    var company = null;
    if (BOARD === 'linkedin') {
      // Next to a list of results the heading may be the list's: the offer's title links to the offer.
      title = firstText('h1 a[href*="/jobs/view/' + key + '"]') || firstText('.job-details-jobs-unified-top-card__job-title') ||
        (/\/jobs\/view\//.test(location.pathname) ? heading : null);
      company = firstText('.job-details-jobs-unified-top-card__company-name') || (title && firstText('a[href*="/company/"]', title.el));
    } else if (BOARD === 'wttj') {
      company = firstText('main a[href*="/companies/"]:not([href*="/jobs"])') || firstText('a[href*="/companies/"]:not([href*="/jobs"])', heading && heading.el);
    }
    return { title: title ? title.text : '', company: company ? company.text : '' };
  }

  var state = window.__applyKeep;
  if (!state) {
    state = window.__applyKeep = { key: null, status: 'idle', pending: null, id: 0 };
    // Called by the app once the offer is saved or not.
    state.done = function (id, ok) {
      if (id === state.id && state.status !== 'idle') state.show(ok ? 'saved' : 'failed');
    };
  }

  function field(label, value) {
    var input = document.createElement('input');
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    input.value = value;
    input.maxLength = 200;
    input.style.cssText =
      'width:170px;height:32px;box-sizing:border-box;padding:0 10px;border:1px solid #e7e5e4;border-radius:8px;background:#fff;color:#0c0a09;font:inherit';
    // The board's own keyboard shortcuts must not react to what is typed here.
    ['keydown', 'keyup', 'keypress'].forEach(function (type) {
      input.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    return input;
  }

  function button(label, primary) {
    var el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.style.cssText =
      'height:32px;padding:0 12px;border:0;border-radius:8px;font:inherit;cursor:pointer;flex:none;' +
      (primary ? 'background:#0c0a09;color:#fff' : 'background:transparent;color:#57534e');
    return el;
  }

  function build() {
    var old = document.getElementById(ID);
    if (old) old.remove();
    var host = document.createElement('div');
    host.id = ID;
    host.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647';
    var bar = document.createElement('div');
    bar.style.cssText =
      'display:flex;align-items:center;gap:8px;padding:8px;border-radius:14px;background:#fff;color:#0c0a09;max-width:calc(100vw - 48px);box-sizing:border-box;' +
      'border:1px solid #e7e5e4;box-shadow:0 8px 30px rgba(0,0,0,.16);font:500 13px -apple-system,system-ui,sans-serif;white-space:nowrap';

    if (history.length > 1) {
      var back = button(copy.back, false);
      back.addEventListener('click', function () { history.back(); });
      bar.append(back);
    }

    var offer = readOffer(state.key);
    var titleField = null;
    var companyField = null;
    if (offer.title && offer.company) {
      var name = document.createElement('span');
      name.textContent = offer.title + ' · ' + offer.company;
      name.style.cssText = 'overflow:hidden;text-overflow:ellipsis;max-width:420px;padding:0 8px';
      bar.append(name);
    } else {
      // The page could not be read in full: the user completes the two facts an offer needs.
      titleField = field(copy.title, offer.title);
      companyField = field(copy.company, offer.company);
      bar.append(titleField, companyField);
    }

    var keep = button(copy.keep, true);
    keep.addEventListener('click', function (event) {
      if (!event.isTrusted) return;
      var latest = readOffer(state.key);
      if (titleField) {
        latest.title = clean(titleField.value);
        latest.company = clean(companyField.value);
      }
      var missing = titleField && (!latest.title ? titleField : !latest.company ? companyField : null);
      if (missing) return missing.focus();
      latest.id = state.id = Date.now();
      latest.url = location.href;
      state.pending = latest;
      state.show('saving');
      setTimeout(function () {
        if (state.id === latest.id && state.status === 'saving') state.show('failed');
      }, WAIT_MS);
    });
    bar.append(keep);

    state.show = function (status) {
      state.status = status;
      keep.textContent = status === 'idle' ? copy.keep : copy[status];
      keep.disabled = status === 'saving' || status === 'saved';
      keep.style.opacity = status === 'saving' ? '.5' : '1';
      keep.style.background = status === 'saved' ? '#15803d' : '#0c0a09';
    };
    state.show('idle');
    state.label = offer.title + '|' + offer.company;
    host.attachShadow({ mode: 'closed' }).append(bar);
    document.body.append(host);
  }

  // An offer opened from the results stays in this window: the bar lives here, and Back returns to the results.
  if (!state.links) {
    state.links = true;
    document.addEventListener('click', function (event) {
      var link = event.target instanceof Element && event.target.closest('a[target]');
      if (link && link.hostname === location.hostname) link.target = '_self';
    }, true);
  }

  var key = jobKey();
  var host = document.getElementById(ID);
  if (!key) {
    if (host) host.remove();
    state.key = null;
  } else if (key !== state.key || !host) {
    state.key = key;
    state.id = 0;
    build();
  } else if (state.status === 'idle' && document.activeElement !== host) {
    // The page finished loading after the bar appeared: show what it says now.
    var now = readOffer(key);
    var better = now.title && now.company;
    if (better && state.label !== now.title + '|' + now.company) build();
  }

  var pending = state.pending;
  state.pending = null;
  return pending;
})()
