<?php

namespace App\Enums;

enum StatusEnum: string
{
    case Open = 'open';
    case InProgress = 'in-progress';
    case Resolved = 'resolved';
    case Closed = 'closed';
}
