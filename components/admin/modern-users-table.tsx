'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Search,
  Filter,
  UserPlus,
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  Crown,
  User,
  Mail,
  Calendar,
  Activity,
} from 'lucide-react'
import { useState } from 'react'

interface User {
  id: string
  name: string
  email: string
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
  status: 'active' | 'inactive' | 'suspended'
  plan: 'gratuit' | 'starter' | 'pro' | 'enterprise'
  joinedAt: string
  lastActive: string
  postsCount: number
}

const mockUsers: User[] = [
  {
    id: '1',
    name: 'Jean Dupont',
    email: 'jean.dupont@email.com',
    role: 'USER',
    status: 'active',
    plan: 'pro',
    joinedAt: '2024-01-15',
    lastActive: '2024-07-19',
    postsCount: 45,
  },
  {
    id: '2',
    name: 'Marie Martin',
    email: 'marie.martin@email.com',
    role: 'ADMIN',
    status: 'active',
    plan: 'enterprise',
    joinedAt: '2023-11-20',
    lastActive: '2024-07-18',
    postsCount: 128,
  },
  {
    id: '3',
    name: 'Pierre Durand',
    email: 'pierre.durand@email.com',
    role: 'USER',
    status: 'inactive',
    plan: 'starter',
    joinedAt: '2024-03-08',
    lastActive: '2024-06-15',
    postsCount: 12,
  },
  {
    id: '4',
    name: 'Sophie Bernard',
    email: 'sophie.bernard@email.com',
    role: 'USER',
    status: 'active',
    plan: 'gratuit',
    joinedAt: '2024-06-12',
    lastActive: '2024-07-19',
    postsCount: 3,
  },
  {
    id: '5',
    name: 'Admin System',
    email: 'admin@publimatik.com',
    role: 'SUPER_ADMIN',
    status: 'active',
    plan: 'enterprise',
    joinedAt: '2023-01-01',
    lastActive: '2024-07-19',
    postsCount: 234,
  },
]

function getRoleIcon(role: string) {
  switch (role) {
    case 'SUPER_ADMIN':
      return <Crown className='w-4 h-4 text-yellow-600' />
    case 'ADMIN':
      return <Shield className='w-4 h-4 text-blue-600' />
    default:
      return <User className='w-4 h-4 text-gray-600' />
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'active':
      return <Badge className='bg-green-100 text-green-700'>Actif</Badge>
    case 'inactive':
      return <Badge className='bg-gray-100 text-gray-700'>Inactif</Badge>
    case 'suspended':
      return <Badge className='bg-red-100 text-red-700'>Suspendu</Badge>
    default:
      return <Badge className='bg-gray-100 text-gray-700'>{status}</Badge>
  }
}

function getPlanBadge(plan: string) {
  switch (plan) {
    case 'gratuit':
      return (
        <Badge variant='outline' className='text-gray-600'>
          Gratuit
        </Badge>
      )
    case 'starter':
      return <Badge className='bg-blue-100 text-blue-700'>Starter</Badge>
    case 'pro':
      return <Badge className='bg-purple-100 text-purple-700'>Pro</Badge>
    case 'enterprise':
      return <Badge className='bg-indigo-100 text-indigo-700'>Enterprise</Badge>
    default:
      return <Badge variant='outline'>{plan}</Badge>
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getTimeAgo(dateString: string) {
  const now = new Date()
  const date = new Date(dateString)
  const diffInHours = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60)
  )

  if (diffInHours < 24) {
    return `Il y a ${diffInHours}h`
  } else {
    const diffInDays = Math.floor(diffInHours / 24)
    return `Il y a ${diffInDays}j`
  }
}

export function ModernUsersTable() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || user.status === filterStatus

    return matchesSearch && matchesFilter
  })

  return (
    <Card className='shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='text-lg font-semibold text-gray-900'>
              Gestion des utilisateurs
            </CardTitle>
            <p className='text-sm text-gray-600 mt-1'>
              {filteredUsers.length} utilisateur
              {filteredUsers.length > 1 ? 's' : ''} affiché
              {filteredUsers.length > 1 ? 's' : ''}
            </p>
          </div>
          <Button className='gap-2'>
            <UserPlus className='w-4 h-4' />
            Nouvel utilisateur
          </Button>
        </div>

        {/* Filters */}
        <div className='flex items-center gap-4 mt-4'>
          <div className='relative flex-1 max-w-md'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
            <Input
              type='text'
              placeholder='Rechercher un utilisateur...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='pl-10'
            />
          </div>
          <label htmlFor='status-filter' className='sr-only'>
            Filtrer par statut
          </label>
          <select
            id='status-filter'
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className='px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          >
            <option value='all'>Tous les statuts</option>
            <option value='active'>Actifs</option>
            <option value='inactive'>Inactifs</option>
            <option value='suspended'>Suspendus</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className='p-0'>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead className='bg-gray-50 border-b border-gray-200'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Utilisateur
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Rôle
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Plan
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Statut
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Posts
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Dernière activité
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className='bg-white divide-y divide-gray-200'>
              {filteredUsers.map(user => (
                <tr
                  key={user.id}
                  className='hover:bg-gray-50 transition-colors'
                >
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center'>
                        <span className='text-white font-medium text-sm'>
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className='text-sm font-medium text-gray-900'>
                          {user.name}
                        </div>
                        <div className='text-sm text-gray-500 flex items-center gap-1'>
                          <Mail className='w-3 h-3' />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-2'>
                      {getRoleIcon(user.role)}
                      <span className='text-sm text-gray-900'>
                        {user.role === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : user.role === 'ADMIN'
                            ? 'Admin'
                            : 'Utilisateur'}
                      </span>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    {getPlanBadge(user.plan)}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    {getStatusBadge(user.status)}
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-2'>
                      <Activity className='w-4 h-4 text-gray-400' />
                      <span className='text-sm font-medium text-gray-900'>
                        {user.postsCount}
                      </span>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='text-sm text-gray-900'>
                      {getTimeAgo(user.lastActive)}
                    </div>
                    <div className='text-sm text-gray-500 flex items-center gap-1'>
                      <Calendar className='w-3 h-3' />
                      Inscrit le {formatDate(user.joinedAt)}
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center gap-2'>
                      <Button variant='ghost' size='sm' className='p-2'>
                        <Edit className='w-4 h-4' />
                      </Button>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='p-2 text-red-600 hover:text-red-700'
                      >
                        <Trash2 className='w-4 h-4' />
                      </Button>
                      <Button variant='ghost' size='sm' className='p-2'>
                        <MoreHorizontal className='w-4 h-4' />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className='text-center py-12'>
            <User className='w-12 h-12 text-gray-400 mx-auto mb-4' />
            <p className='text-gray-500'>Aucun utilisateur trouvé</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
