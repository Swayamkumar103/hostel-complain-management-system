import mongoose from 'mongoose';

const HostelSchema = new mongoose.Schema(
  {
    // Hostel name e.g., "Boys Hostel A", "Girls Hostel 1"
    name: {
      type: String,
      required: [true, 'Hostel name is required'],
      unique: true,
      trim: true,
    },
    // Type of hostel
    type: {
      type: String,
      enum: ['Boys', 'Girls', 'Co-ed'],
      required: true,
    },
    // Number of rooms in the hostel
    totalRooms: {
      type: Number,
      default: 0,
    },
    // Physical address or block number
    address: {
      type: String,
      trim: true,
      default: '',
    },
    // The warden assigned to manage this hostel
    warden: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Brief description of the hostel
    description: {
      type: String,
      default: '',
    },
    // Whether this hostel is currently active
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Hostel = mongoose.models.Hostel || mongoose.model('Hostel', HostelSchema);

export default Hostel;
