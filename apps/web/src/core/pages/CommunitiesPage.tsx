
import { useState } from 'react'
import CommunityCard from '../components/CommunityCard'

const communities = [
  {
    id: '1',
    name: 'Technology',
    description: 'Connect with people interested in technology.',
    type: 'Technology',
  },
  {
    id: '2',
    name: 'Education',
    description: 'Share knowledge and learning opportunities.',
    type: 'Education',
  },
  {
    id: '3',
    name: 'Sports',
    description: 'Connect with sports lovers and teams.',
    type: 'Sports',
  },
]

function CommunitiesPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCommunities = communities.filter((community) =>
    community.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div>
      <h1>Our Communities</h1>
      <p>Explore and join communities that interest you.</p>

      <form onSubmit={(event) => event.preventDefault()}>
        <input
          type="text"
          placeholder="Search communities..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div>
        {filteredCommunities.length > 0 ? (
          filteredCommunities.map((community) => (
            <CommunityCard
              key={community.id}
              community={community}
            />
          ))
        ) : (
          <p>No communities found.</p>
        )}
      </div>
    </div>
  )
}

export default CommunitiesPage
