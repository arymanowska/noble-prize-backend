const express = require('express');
const router = express.Router();
const { getDB } = require('../db');
const axios = require('axios');

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const data = await db.collection('NobelAPI').find({}).limit(1100).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Blad pobierania" });
  }
});

router.get('/stats/countries', async (req, res) => {
  try {
    const db = getDB();

    const stats = await db.collection('NobelAPI').aggregate([
      {
        $group: {
          _id: '$bornCountryCode', 
          countryName: { $first: '$bornCountry' },
          count: { $sum: 1 },
          laureates: { 
            $push: { 
              name: { $concat: [{ $ifNull: ['$firstname', ''] }, ' ', { $ifNull: ['$surname', ''] }] },
              categories: '$prizes.category'
            } 
          }
        }
      }
    ]).toArray();

    const response = await axios.get("https://restcountries.com/v3.1/all?fields=flags,latlng,name,cca2");
    const jsonCountries = response.data;

    const result = jsonCountries.map(country => {
      const match = stats.find(s => s._id === country.cca2);

      if (!match) return null;

      const jitterLat = (Math.random() - 0.5) * 1.5;
      const jitterLng = (Math.random() - 0.5) * 1.5;

      return {
        country: country.name.common,
        code: country.cca2.toLowerCase(),
        lat: country.latlng[0] + jitterLat,
        lng: country.latlng[1] + jitterLng,
        count: match.count,
        flags: country.flags,
        laureates: match.laureates
      };
    }).filter(c => c !== null && c.count > 0);

    res.json(result);
  } catch (error) {
    console.error("Błąd mapy:", error.message);
    res.status(500).json({ error: "Blad serwera" });
  }
});

router.get('/stats/categories', async (req, res) => {
  try {
    const db = getDB();
    const stats = await db.collection('NobelAPI').aggregate([
      { $unwind: '$prizes' },
      { $group: { _id: '$prizes.category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Blad kategorii" });
  }
});

router.get('/stats/years', async (req, res) => {
  try {
    const db = getDB();
    const stats = await db.collection('NobelAPI').aggregate([
      { $unwind: '$prizes' },
      { $group: { _id: '$prizes.year', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]).toArray();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Blad lat" });
  }
});

module.exports = router;