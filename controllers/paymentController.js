const Fee = require('../models/Fee');
const Student = require('../models/Student');
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const createFee = async (req, res) => {
  const { studentId, title, amount, dueDate } = req.body;
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const fee = new Fee({
      student: student._id,
      title,
      amount,
      dueDate,
    });

    await fee.save();
    res.status(201).json(fee);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getStudentFees = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    const fees = await Fee.find({ student: student._id }).sort({ dueDate: 1 });
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllFees = async (req, res) => {
  try {
    const fees = await Fee.find({})
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email' }
      })
      .sort({ createdAt: -1 });
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const createCheckoutSession = async (req, res) => {
  const { feeId } = req.body;
  
  const origin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173';

  try {
    const fee = await Fee.findById(feeId);
    if (!fee) return res.status(404).json({ message: 'Fee not found' });

    const unitAmount = Math.round(fee.amount * 100);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr', 
            product_data: {
              name: fee.title,
            },
            unit_amount: unitAmount, 
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/payment/success?fee_id=${feeId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/student/fees`, 
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe Session Error:", error);
    res.status(500).json({ message: 'Payment Error', error: error.message });
  }
};

const verifyPayment = async (req, res) => {
  const { feeId, sessionId } = req.body;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === 'paid') {
      const fee = await Fee.findById(feeId);
      if (fee) {
        fee.status = 'Paid';
        fee.transactionId = session.payment_intent;
        await fee.save();
        return res.json({ success: true, message: 'Payment verified' });
      }
    }
    res.status(400).json({ success: false, message: 'Payment verification failed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createFee,
  getStudentFees,
  getAllFees,
  createCheckoutSession,
  verifyPayment
};