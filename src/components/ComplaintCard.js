'use client';

import Link from 'next/link';
import { Clock, MapPin, Tag } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

export default function ComplaintCard({ complaint, linkPrefix }) {
  // Format date to readable string e.g., "Nov 19, 2024"
  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
      {/* Top row: title + status */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">
          {complaint.title}
        </h3>
        <StatusBadge status={complaint.status} />
      </div>

      {/* Description */}
      <p className="text-xs text-gray-500 mb-4 line-clamp-2">{complaint.description}</p>

      {/* Meta info: category, room, date */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Tag size={13} />
          <span>{complaint.category}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <MapPin size={13} />
          <span>Room {complaint.roomNumber}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Clock size={13} />
          <span>{formatDate(complaint.createdAt)}</span>
        </div>
      </div>

      {/* Priority + View button */}
      <div className="flex items-center justify-between">
        <PriorityBadge priority={complaint.priority} />
        <Link
          href={`${linkPrefix}/${complaint._id}`}
          className="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors text-white"
          style={{ backgroundColor: '#5038FF' }}
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
