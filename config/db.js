const mongoose = require('mongoose');
const config = require('config');
const db = config.get('mongoURI');
//ssh-pass 3Vr+g2ajm@vUGyA
const connectDB = async () => {
    try{
        await mongoose.connect(db, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            // useCreateIndex: true,
            // useFindAndModify: false
        });
        console.log('MongoDB Connected');
    } catch(e) {
        console.error('Error Connecting DB', e.message);
        // exit process with failure
        process.exit(1);
    }
};

module.exports = connectDB;