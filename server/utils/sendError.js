// Sends an error response (400 for bad data, 500 for anything else)
const sendError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  console.log(error);
  res.status(500).json({ message: 'Server error: ' + error.message });
};

module.exports = sendError;
