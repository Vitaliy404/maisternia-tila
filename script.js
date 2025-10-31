// script.js — фінальна версія з EmailJS інтеграцією
document.addEventListener('DOMContentLoaded', function () {
  var main = document.getElementById('main-content');
  var serviceList = document.getElementById('service-list');

  if (!main || !serviceList) {
    console.error('Не знайдено main-content або service-list у DOM.');
    return;
  }

  var selectedService = '';
  var selectedDateObj = null;
  var selectedTime = '';

  var DATE_CONTAINER_ID = 'date-container';
  var TIME_CONTAINER_ID = 'time-container';
  var FORM_WRAPPER_ID = 'booking-form';

  // Ініціалізація кнопок послуг
  function initServiceButtons() {
    var buttons = document.querySelectorAll('.service-btn');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          selectedService = btn.textContent.trim();
          showDates();
        });
      })(buttons[i]);
    }
  }

  // Показ календаря на 20 днів
  function showDates() {
    serviceList.style.display = 'none';
    removeById(DATE_CONTAINER_ID);
    removeById(TIME_CONTAINER_ID);
    removeById(FORM_WRAPPER_ID);

    var container = document.createElement('div');
    container.id = DATE_CONTAINER_ID;
    container.className = 'button-grid';

    var today = new Date();
    for (var i = 0; i < 20; i++) {
      (function (i) {
        var d = new Date(today);
        d.setDate(today.getDate() + i);
        var weekdayShort = d.toLocaleDateString('uk-UA', { weekday: 'short' });
        var monthName = d.toLocaleDateString('uk-UA', { month: 'long' });
        var dayNum = d.getDate();
        var label = monthName + ' ' + dayNum + ' ' + weekdayShort;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'date-btn';
        btn.textContent = label;

        btn.addEventListener('click', function () {
          selectedDateObj = new Date(d.getTime());
          container.remove();
          showTimes();
        });

        container.appendChild(btn);
      })(i);
    }

    main.appendChild(container);
  }

  // Показ вибору часу
  function showTimes() {
    removeById(TIME_CONTAINER_ID);
    removeById(FORM_WRAPPER_ID);

    var container = document.createElement('div');
    container.id = TIME_CONTAINER_ID;
    container.className = 'button-grid';

    var times = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'];
    var dateKey = selectedDateObj ? selectedDateObj.toISOString().slice(0, 10) : null;
    if (!dateKey) return;

    for (var i = 0; i < times.length; i++) {
      (function (t) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'time-btn';

        var storageKey = dateKey + '|' + t;
        if (localStorage.getItem(storageKey) === 'booked') {
          btn.disabled = true;
          btn.textContent = 'Зайнято';
          btn.style.opacity = '0.5';
        } else {
          btn.textContent = t;
        }

        btn.addEventListener('click', function () {
          if (btn.disabled) return;
          selectedTime = t;
          container.remove();
          showForm();
        });

        container.appendChild(btn);
      })(times[i]);
    }

    main.appendChild(container);
  }

  // Форма бронювання
  function showForm() {
    removeById(FORM_WRAPPER_ID);

    var wrapper = document.createElement('div');
    wrapper.id = FORM_WRAPPER_ID;

    var prettyDate = selectedDateObj
      ? selectedDateObj.toLocaleDateString('uk-UA', { month: 'long' }) + ' ' + selectedDateObj.getDate()
      : '';

    var header = document.createElement('h3');
    header.innerHTML =
      '<b>Ви обрали:</b> ' + escapeHtml(selectedService) + '<br>' +
      '<b>Дата:</b> ' + escapeHtml(prettyDate) + '<br>' +
      '<b>Час:</b> ' + escapeHtml(selectedTime);

    var form = document.createElement('form');
    form.className = 'appointment-form';

    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = "Імʼя";
    nameInput.
required = true;

    var phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.placeholder = '+380*********';
    phoneInput.pattern = '\\+380\\d{9}';
    phoneInput.required = true;

    var submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'submit-btn';
    submit.textContent = 'Записатись';

    form.appendChild(nameInput);
    form.appendChild(phoneInput);
    form.appendChild(submit);

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      if (!name || !phone) {
        alert('Будь ласка, заповніть всі поля.');
        return;
      }

      var dateKey = selectedDateObj ? selectedDateObj.toISOString().slice(0, 10) : 'unknown';
      var prettyDate = selectedDateObj
        ? selectedDateObj.toLocaleDateString('uk-UA', { month: 'long' }) + ' ' + selectedDateObj.getDate()
        : '';

      var templateParams = {
        service: selectedService,
        date: prettyDate,
        time: selectedTime,
        name: name,
        phone: phone
      };

      // 🔹 Відправка через EmailJS
      emailjs.send("service_pd10fyv", "template_zqa67rb", templateParams)
        .then(function() {
          alert("✅ Дякуємо, " + name + "! Ваша заявка відправлена.");
          // Позначаємо час як зайнятий
          var storageKey = dateKey + '|' + selectedTime;
          localStorage.setItem(storageKey, 'booked');
          wrapper.remove();
          showTimes();
        }, function(error) {
          alert("❌ Виникла помилка при відправці.\n" + JSON.stringify(error));
        });
    });

    wrapper.appendChild(header);
    wrapper.appendChild(form);
    main.appendChild(wrapper);
  }

  // Службові функції
  function removeById(id) {
    var el = document.getElementById(id);
    if (el) el.remove();
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  initServiceButtons();
});