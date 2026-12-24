require('dotenv').config();

const connectDB = require('./config/db');
const app = require('./app');
const Contribution = require('./models/Contribution');
const MeetingFeedback = require('./models/MeetingFeedback');
const migrateLegacyValidations = require('./utils/migrateLegacyValidations');
const cleanupBirthdayData = require('./utils/cleanupBirthdayData');

connectDB().then(async () => {
  // Supprime l'ancien index unique (memberId, month) toujours présent en
  // base depuis avant l'autorisation des cotisations multiples par mois ;
  // Mongoose ne le fait pas automatiquement, seulement à la création.
  await Contribution.syncIndexes();
  await MeetingFeedback.syncIndexes();
  await Contribution.updateMany({ year: { $exists: false } }, { $set: { year: 2026 } });
  await MeetingFeedback.updateMany({ year: { $exists: false } }, { $set: { year: 2026 } });
  await migrateLegacyValidations();
  await cleanupBirthdayData();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Serveur démarré sur http://localhost:${PORT}`));
