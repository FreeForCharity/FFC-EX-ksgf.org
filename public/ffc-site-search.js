// Site search. WordPress used to answer searches on its server; this page does
// it in the browser from search-index.json, a list of the site's own pages.
;(function () {
  var box = document.getElementById('ffc-search-results')
  if (!box) return
  var query = (new URLSearchParams(location.search).get('s') || '').trim()
  Array.prototype.forEach.call(document.querySelectorAll('input[name="s"]'), function (i) {
    i.value = query
  })
  function plain(s) {
    return s
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text) n.textContent = text
    return n
  }
  function link(page, cls, text) {
    var a = el('a', cls, text)
    a.href = '../' + page.u
    return a
  }
  function excerpt(page) {
    var words = page.x.split(' ')
    return words.slice(0, 55).join(' ') + (words.length > 55 ? '...' : '')
  }
  function show(pages) {
    var title = document.querySelector('.page-title')
    box.textContent = ''
    title.textContent = pages.length ? 'Search Results for: ' + query : 'Nothing Found'
    if (!pages.length) {
      box.appendChild(el('p', '', 'Sorry, but nothing matched your search terms. Please try again with some different keywords.'))
      return
    }
    pages.forEach(function (page) {
      var art = el('article', 'post type-post hentry')
      var row = el('div', 'page-box row')
      if (page.i) {
        var pic = el('div', 'box-image col-lg-6 col-md-6 p-0')
        var img = el('img', 'wp-post-image')
        img.src = '../' + page.i
        img.alt = ''
        img.loading = 'lazy'
        pic.appendChild(img)
        row.appendChild(pic)
      }
      var body = el('div', 'box-content ' + (page.i ? 'col-lg-6 col-md-6' : 'col-lg-12 col-md-12'))
      var h = el('h4')
      h.appendChild(link(page, '', page.t))
      body.appendChild(h)
      body.appendChild(el('p', '', excerpt(page)))
      var more = el('div', 'readmore-btn pt-4')
      more.appendChild(link(page, 'blogbutton-small', 'Read More'))
      body.appendChild(more)
      row.appendChild(body)
      art.appendChild(row)
      box.appendChild(art)
    })
  }
  var phrase = plain(query)
  var terms = phrase.match(/"[^"]+"|[^\s",]+/g) || []
  terms = terms.map(function (t) {
    return t.replace(/"/g, '')
  })
  fetch('../search-index.json')
    .then(function (r) {
      return r.json()
    })
    .then(function (pages) {
      var hits = pages
        .filter(function (p) {
          var all = plain(p.t + ' ' + p.x)
          return terms.every(function (t) {
            return all.indexOf(t) !== -1
          })
        })
        .map(function (p, i) {
          var title = plain(p.t)
          var rank = title.indexOf(phrase) !== -1 ? 0 : 2
          if (
            rank &&
            terms.some(function (t) {
              return title.indexOf(t) !== -1
            })
          )
            rank = 1
          return { p: p, rank: rank, i: i }
        })
        .sort(function (a, b) {
          return a.rank - b.rank || a.i - b.i
        })
      show(
        hits.map(function (h) {
          return h.p
        })
      )
    })
    .catch(function () {
      box.textContent = 'The search could not load. Please use the menu above.'
    })
})()
