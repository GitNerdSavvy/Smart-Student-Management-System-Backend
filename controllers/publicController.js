const Teacher = require('../models/Teacher');

const getPublicTeacherList = async (req, res) => {
  try {
    const teachers = await Teacher.find({})
      .populate('user', 'name email'); 
    
    const validTeachers = teachers.filter(t => t.user);

    const processedTeachers = validTeachers.map(t => ({
        _id: t.user._id, 
        name: t.user.name,
    }));
    
    res.json(processedTeachers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { 
  getPublicTeacherList
};