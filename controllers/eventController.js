const Event = require('../models/Event');

const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({}).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, date, venue, registrationLink } = req.body;
    
    const imageUrl = req.file ? req.file.path : null;

    const event = new Event({
      title,
      description,
      date,
      venue,
      registrationLink: registrationLink || null,
      imageUrl: imageUrl,
      createdBy: req.user._id,
    });

    const createdEvent = await event.save();
    res.status(201).json(createdEvent);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { title, description, date, venue, registrationLink } = req.body;
    const event = await Event.findById(req.params.id);

    if (event) {
      event.title = title || event.title;
      event.description = description || event.description;
      event.date = date || event.date;
      event.venue = venue || event.venue;
      event.registrationLink = registrationLink || event.registrationLink;

      if (req.file) {
        event.imageUrl = req.file.path;
      }

      const updatedEvent = await event.save();
      res.json(updatedEvent);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (event) {
      await event.deleteOne();
      res.json({ message: 'Event removed' });
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
};