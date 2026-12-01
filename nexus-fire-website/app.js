const path = require('path');
const express = require('express');
const indexRoutes = require('./routes/indexRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', indexRoutes);

app.listen(PORT, () => {
  console.log(`Nexus Fire website listening on port ${PORT}`);
});
