const { NlpManager } = require('node-nlp');

const manager = new NlpManager({ languages: ['en'], forceNER: true });

manager.addDocument('en', 'show me my grades', 'get.grades');
manager.addDocument('en', 'what are my marks', 'get.grades');
manager.addDocument('en', 'did I pass?', 'get.grades');

manager.addDocument('en', 'show my attendance', 'get.attendance');
manager.addDocument('en', 'what is my attendance', 'get.attendance');
manager.addDocument('en', 'how many classes did I miss', 'get.attendance');

manager.addDocument('en', 'hello', 'greetings.hello');
manager.addDocument('en', 'hi', 'greetings.hello');

manager.addAnswer('en', 'get.grades', 'Fetching your grades...');
manager.addAnswer('en', 'get.attendance', 'Looking up your attendance...');
manager.addAnswer('en', 'greetings.hello', 'Hello! How can I help you?');
manager.addAnswer('en', 'None', "Sorry, I don't understand. You can ask me about your grades or attendance.");

const trainBot = async () => {
  await manager.train();
  manager.save();
  console.log('AI Bot Trained and Saved.');
};

trainBot();

module.exports = manager;