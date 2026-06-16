<?php

namespace App\Enums;

enum UserRoleEnum: string
{
    case Client = 'client';
    case Agent = 'agent';
}
